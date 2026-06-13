import { describe, expect, it } from "bun:test";

import { FakePaymentProvider } from "../payments/fake";

const FAKE_ID_PATTERN = /^fake_/;
const SUB_ID_PATTERN = /^sub_/;

describe("FakePaymentProvider", () => {
  const provider = new FakePaymentProvider();

  describe("createCustomer", () => {
    it("returns a providerCustomerId with fake_ prefix", async () => {
      const result = await provider.createCustomer({
        email: "test@example.com",
        name: "Test Store",
      });

      expect(result.providerCustomerId).toMatch(FAKE_ID_PATTERN);
      expect(result.providerCustomerId.length).toBeGreaterThan(10);
    });

    it("returns different IDs for different customers", async () => {
      const result1 = await provider.createCustomer({
        email: "a@example.com",
        name: "Store A",
      });
      const result2 = await provider.createCustomer({
        email: "b@example.com",
        name: "Store B",
      });

      expect(result1.providerCustomerId).not.toBe(result2.providerCustomerId);
    });
  });

  describe("createSubscription", () => {
    it("returns active status with sub_ prefix", async () => {
      const result = await provider.createSubscription({
        providerCustomerId: "fake_cust_001",
        planId: "plan_free",
      });

      expect(result.subscriptionId).toMatch(SUB_ID_PATTERN);
      expect(result.status).toBe("active");
    });
  });

  describe("cancelSubscription", () => {
    it("resolves without error", async () => {
      await expect(
        provider.cancelSubscription({ subscriptionId: "sub_001" })
      ).resolves.toBeUndefined();
    });
  });

  describe("getInvoices", () => {
    it("returns an empty array", async () => {
      const result = await provider.getInvoices({
        providerCustomerId: "fake_cust_001",
      });

      expect(result).toEqual([]);
    });
  });
});
