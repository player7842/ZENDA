import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import pool from '../src/config/db.js';
import env from '../src/config/env.js';
import * as auth from '../src/controllers/adminController/authController.js';
import { escenario, rutas, solicitud } from './fixtures/auth-database-errors-child.js';

const nombres = Object.keys(rutas);
afterEach(() => vi.restoreAllMocks());

function preparar(fallo) {
  const mock = escenario(fallo);
  vi.spyOn(pool, 'connect').mockImplementation(mock.connect);
  vi.spyOn(pool, 'query').mockImplementation(mock.query);
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const res = { statusCode: 200 };
  res.status = vi.fn((code) => { res.statusCode = code; return res; });
  res.json = vi.fn(() => res);
  res.cookie = vi.fn(() => res);
  res.clearCookie = vi.fn(() => res);
  return { mock, res, log };
}

function respuestaUnica(res, code) {
  expect(res.statusCode).toBe(code);
  expect(res.json).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(res.json.mock.calls)).not.toMatch(/NIC02|SELECT|ROLLBACK|23505/);
}

describe.each(nombres)('NIC-02.1: %s', (nombre) => {
  it.each(['acquire', 'begin', 'statement', 'commit', 'rollback'])('controla %s y libera correctamente', async (fallo) => {
    const { mock, res, log } = preparar(fallo);
    await expect(auth[nombre](solicitud(nombre), res)).resolves.toBeUndefined();
    respuestaUnica(res, 500);
    expect(log).toHaveBeenCalledWith(`Error en ${nombre}:`, mock.original);
    expect(mock.liberaciones).toHaveLength(fallo === 'acquire' ? 0 : 1);
    expect(mock.consultas.filter((sql) => sql === 'ROLLBACK')).toHaveLength(
      ['statement', 'commit', 'rollback'].includes(fallo) ? 1 : 0,
    );
    if (fallo === 'rollback') {
      expect(mock.liberaciones[0]).toBe(mock.rollbackError);
      expect(log).toHaveBeenCalledWith('Error al revertir transacción de autenticación:', mock.rollbackError);
    } else if (['begin', 'commit'].includes(fallo)) {
      expect(mock.liberaciones[0]).toBe(mock.original);
    } else if (fallo === 'statement') {
      expect(mock.liberaciones[0]).toBeUndefined();
    }
    expect(res.cookie).not.toHaveBeenCalled();
  });

  it('mantiene la respuesta de éxito y libera una conexión sana', async () => {
    const { mock, res } = preparar('success');
    await auth[nombre](solicitud(nombre), res);
    respuestaUnica(res, nombre === 'register' ? 201 : 200);
    expect(mock.consultas.filter((sql) => sql === 'COMMIT')).toHaveLength(1);
    expect(mock.consultas).not.toContain('ROLLBACK');
    expect(mock.liberaciones).toEqual([undefined]);
    if (nombre === 'refresh') expect(res.cookie).toHaveBeenCalledTimes(1);
  });

  it('mantiene validaciones tempranas y libera sin transacción', async () => {
    const { mock, res } = preparar('success');
    await auth[nombre](solicitud(nombre, true), res);
    respuestaUnica(res, nombre === 'refresh' ? 401 : 400);
    expect(mock.consultas).toEqual([]);
    expect(mock.liberaciones).toEqual([undefined]);
  });
});

describe.each(['resetPassword', 'verifyEmail', 'refresh'])('rollback temprano: %s', (nombre) => {
  it.each(['early', 'early-rollback'])('maneja %s sin repetir rollback', async (fallo) => {
    const { mock, res } = preparar(fallo);
    await auth[nombre](solicitud(nombre), res);
    respuestaUnica(res, fallo === 'early-rollback' ? 500 : nombre === 'refresh' ? 401 : 400);
    expect(mock.consultas.filter((sql) => sql === 'ROLLBACK')).toHaveLength(1);
    expect(mock.liberaciones).toEqual([fallo === 'early-rollback' ? mock.rollbackError : undefined]);
  });
});

it.each(['inactive', 'inactive-rollback'])('refresh: usuario inactivo, %s', async (fallo) => {
  const { mock, res } = preparar(fallo);
  await auth.refresh(solicitud('refresh'), res);
  respuestaUnica(res, fallo === 'inactive' ? 401 : 500);
  expect(mock.consultas.filter((sql) => sql === 'ROLLBACK')).toHaveLength(1);
  expect(mock.liberaciones).toEqual([fallo === 'inactive' ? undefined : mock.rollbackError]);
});

it('register conserva 409 ante una violación de unicidad dentro de la transacción', async () => {
  const { mock, res } = preparar('duplicate');
  await auth.register(solicitud('register'), res);
  respuestaUnica(res, 409);
  expect(mock.consultas.at(-1)).toBe('ROLLBACK');
  expect(mock.liberaciones).toEqual([undefined]);
});

it('register controla consultas previas a BEGIN sin intentar rollback', async () => {
  const { mock, res } = preparar('preflight');
  await auth.register(solicitud('register'), res);
  respuestaUnica(res, 500);
  expect(mock.consultas).toEqual([]);
  expect(mock.liberaciones).toEqual([undefined]);
});

async function comprobarProceso(fallo, nombre) {
  const child = fork(fileURLToPath(new URL('./fixtures/auth-database-errors-child.js', import.meta.url)),
    [fallo, nombre], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
      env: { ...process.env, NODE_ENV: 'test', EMAIL_USER: '', EMAIL_PASS: '' } });
  let stderr = '';
  let evidence;
  let failure;
  let result;
  let onExit;
  let onError;
  let onMessage;
  const onData = (data) => { stderr += data; };
  const exited = new Promise((resolve) => {
    onExit = (code, signal) => resolve([code, signal]);
  });
  const failed = new Promise((_, reject) => { onError = reject; });
  const ready = new Promise((resolve) => {
    onMessage = (message) => {
      if (message.evidence) evidence = message.evidence;
      if (message.port) resolve(message);
    };
  });
  child.stderr.on('data', onData);
  child.on('message', onMessage);
  child.once('exit', onExit);
  child.on('error', onError);
  const requests = new AbortController();
  const timers = new Set();
  const esperar = async (promise, ms, message) => {
    let timer;
    try {
      return await Promise.race([
        promise,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(`${message}: ${stderr}`)), ms);
          timers.add(timer);
        }),
      ]);
    } finally {
      clearTimeout(timer);
      timers.delete(timer);
    }
  };
  const comprobar = async () => {
    const { port, req } = await esperar(Promise.race([
      ready,
      exited.then(([code, signal]) => {
        throw new Error(`Hijo terminó antes de iniciar (${code}, ${signal}): ${stderr}`);
      }),
    ]), 10000, 'Hijo no inició en 10s');
    const response = await fetch(`http://127.0.0.1:${port}/api/auth/${rutas[nombre]}`, {
      method: 'POST',
      headers: {
        ...req.headers,
        'content-type': 'application/json',
        ...(nombre === 'refresh' ? {
          origin: env.frontendUrl,
          'x-zenda-csrf': '1',
        } : {}),
      },
      body: JSON.stringify(req.body),
      signal: AbortSignal.any([requests.signal, AbortSignal.timeout(5000)]),
    });
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ message: expect.stringMatching(/^Error del servidor/) });
    const health = await fetch(`http://127.0.0.1:${port}/api/health`, {
      signal: AbortSignal.any([requests.signal, AbortSignal.timeout(5000)]),
    });
    expect(health.status).toBe(200);
    await health.json();
    child.send('close');
    expect(await esperar(exited, 3000, 'Hijo no cerró en 3s'), stderr).toEqual([0, null]);
    return { evidence, stderr };
  };
  try {
    // El límite total deja margen para limpiar antes del timeout de Vitest (20s).
    result = await esperar(Promise.race([comprobar(), failed]), 15000, 'Hijo excedió el plazo total de 15s');
  } catch (error) {
    failure = error;
  } finally {
    requests.abort();
    try {
      if (child.exitCode === null && child.signalCode === null) {
        child.kill('SIGKILL');
        await esperar(exited, 2000, 'Hijo no terminó tras SIGKILL en 2s');
      }
    } catch (error) {
      failure = failure
        ? new AggregateError([failure, error], 'Fallaron la prueba y la limpieza del hijo')
        : error;
    } finally {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      child.stderr.off('data', onData);
      child.off('message', onMessage);
      child.off('exit', onExit);
      child.off('error', onError);
    }
  }
  if (failure) throw failure;
  return result;
}

describe.each(nombres)('HTTP y estabilidad Node: %s', (nombre) => {
  it.each(['acquire', 'rollback', 'unavailable'])('sobrevive a %s', async (fallo) => {
    const { stderr } = await comprobarProceso(fallo, nombre);
    if (fallo === 'unavailable') expect(stderr).toContain('ECONNREFUSED');
  }, 20000);
});

describe.runIf(process.env.REQUIRE_DB === '1')('Atomicidad con PostgreSQL local requerido', () => {
  it('revierte una escritura real tras un error SQL y permite reutilizar la conexión', async () => {
    const { evidence, stderr } = await comprobarProceso('real-statement', 'verifyEmail');
    expect(stderr).toContain('22012');
    expect(evidence).toEqual({ sameConnection: true, rows: 0 });
  }, 20000);
  it('descarta una conexión cuyo rollback falla y la siguiente consulta funciona', async () => {
    const { evidence, stderr } = await comprobarProceso('real-rollback', 'verifyEmail');
    expect(stderr).toContain('22012');
    expect(stderr).toContain('25P02');
    expect(evidence).toEqual({ discarded: true, healthy: 1 });
  }, 20000);
});
