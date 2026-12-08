import { test } from "node:test";
import assert from "node:assert/strict";
import { fingerprint, licenseListed } from "./check-rebrand.mjs";

const page = (body) => `<html><head><title>t</title></head><body>${body}</body></html>`;

test("nesting change alters the fingerprint", () => {
  const nested = page('<div class="a"><div class="b"></div></div>');
  const siblings = page('<div class="a"></div><div class="b"></div>');
  assert.notEqual(fingerprint(nested), fingerprint(siblings));
});

test("elements inside HTML comments are ignored", () => {
  const withComment = page('<div class="a"></div><!-- <section class="old"></section> -->');
  const without = page('<div class="a"></div>');
  assert.equal(fingerprint(withComment), fingerprint(without));
});

test("single-quoted class attributes are fingerprinted", () => {
  assert.notEqual(fingerprint(page("<div class='x'></div>")), fingerprint(page("<div class='y'></div>")));
});

test("a > inside an attribute value does not hide later attributes", () => {
  const a = page('<div title="1 > 0" class="c1"></div>');
  const b = page('<div title="1 > 0" class="c2"></div>');
  assert.notEqual(fingerprint(a), fingerprint(b));
});

test("text, src, alt and href changes do not alter the fingerprint", () => {
  const a = page('<a class="l" href="/a"><img src="a.jpg" alt="A">Hello</a>');
  const b = page('<a class="l" href="/b"><img src="b.jpg" alt="B">Bye</a>');
  assert.equal(fingerprint(a), fingerprint(b));
});

test("license lookup needs the exact file name, not a substring", () => {
  const ledger = "| `testimonial-place-bali.jpg` | x |";
  assert.equal(licenseListed(ledger, "bali.jpg"), false);
  assert.equal(licenseListed(ledger, "testimonial-place-bali.jpg"), true);
});
