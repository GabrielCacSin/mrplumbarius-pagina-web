import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
} from "./auth";

process.env.JWT_SECRET ??= "test-secret-solo-para-vitest";

describe("hashPassword / verifyPassword", () => {
  it("hashea una contraseña y la verifica correctamente", async () => {
    const hash = await hashPassword("mi-contrasena-123");
    expect(hash).not.toBe("mi-contrasena-123");
    await expect(verifyPassword("mi-contrasena-123", hash)).resolves.toBe(true);
  });

  it("rechaza una contraseña incorrecta", async () => {
    const hash = await hashPassword("mi-contrasena-123");
    await expect(verifyPassword("otra-contrasena", hash)).resolves.toBe(false);
  });
});

describe("signSessionToken / verifySessionToken", () => {
  it("recupera userId y role de un token firmado", async () => {
    const token = await signSessionToken({ userId: "abc123", role: "admin" });
    const payload = await verifySessionToken(token);
    expect(payload).toMatchObject({ userId: "abc123", role: "admin" });
  });

  it("rechaza un token manipulado", async () => {
    const token = await signSessionToken({ userId: "abc123", role: "admin" });
    await expect(verifySessionToken(token + "x")).rejects.toThrow();
  });
});
