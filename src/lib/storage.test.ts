import { describe, expect, it } from "vitest";
import { emptyData } from "./defaults";
import { BackupError, parseData } from "./storage";

describe("parseData", () => {
  it("round-trips and fills missing fields", () => {
    const data = emptyData();
    data.company.name = "Atelier Nour";
    const { company, ...rest } = data;
    const parsed = parseData(JSON.stringify({ ...rest, company: { name: company.name } }));
    expect(parsed.company.name).toBe("Atelier Nour");
    expect(parsed.company.regime).toBe("real");
  });

  it("rejects foreign files", () => {
    expect(() => parseData("not json")).toThrow(BackupError);
    expect(() => parseData('{"version": 2}')).toThrow(BackupError);
  });
});
