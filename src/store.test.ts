import { describe, expect, it } from "vitest";
import { demoData } from "./lib/demo";
import { emptyData } from "./lib/defaults";
import { newDoc, validateForIssue } from "./pages/EditorPage";
import { reducer } from "./store";

describe("reducer", () => {
  it("keeps issued documents when asked to delete them", () => {
    const data = demoData();
    const issued = data.docs.find((d) => d.status !== "draft")!;
    const next = reducer(data, { type: "doc/delete", id: issued.id });
    expect(next.docs).toHaveLength(data.docs.length);
  });

  it("deletes drafts", () => {
    const data = emptyData();
    const draft = newDoc("invoice", data);
    const withDraft = reducer(data, { type: "doc/save", doc: draft });
    expect(reducer(withDraft, { type: "doc/delete", id: draft.id }).docs).toHaveLength(0);
  });

  it("updates status without touching other documents", () => {
    const data = demoData();
    const target = data.docs[1]!;
    const next = reducer(data, { type: "doc/status", id: target.id, status: "cancelled" });
    expect(next.docs.find((d) => d.id === target.id)?.status).toBe("cancelled");
    expect(next.docs.filter((d) => d.status === "cancelled")).toHaveLength(1);
  });
});

describe("validateForIssue", () => {
  it("lists what is missing before a document can be issued", () => {
    const data = emptyData();
    const errors = validateForIssue(newDoc("invoice", data), data);
    expect(errors).toHaveLength(3);
  });

  it("refuses an issue date earlier than the last issued invoice", () => {
    const data = demoData();
    const doc = newDoc("invoice", data);
    doc.client = { ...data.docs[0]!.client };
    doc.lines[0]!.description = "Audit";
    doc.issueDate = `${doc.issueDate.slice(0, 4)}-01-01`;
    doc.dueDate = doc.issueDate;
    const errors = validateForIssue(doc, data);
    expect(errors.some((e) => e.includes("chronologique"))).toBe(true);
  });
});
