const assert = require("assert").strict;
const { execFileSync } = require("child_process");
const cli = require.resolve("../index.js");

for (const backend of ["prism.js", "highlight.js"]) {
  function render(input, ...args) {
    return execFileSync(process.execPath, [cli, "--backend", backend, ...args], {
      input, encoding: "utf8"
    });
  }

  for (const input of ["const x = 1;", "const x = 1;\n", "const x = 1;\r\n", "/* comment\n", ""]) {
    const args = ["-l", "javascript", "--wrap", "--class", "snippet"];
    assert.equal(render(input, ...args, "--linenos"), render(input, ...args),
      `${backend}: ${JSON.stringify(input)}`);
  }

  const numbered = render("first\nsecond", "--linenos");
  const rows = numbered.split("<tr>").slice(1);
  assert.equal(rows.length, 2);
  assert.match(rows[0], /<pre>1<\/pre>.*>first<\/pre>/);
  assert.match(rows[1], /<pre>2<\/pre>.*>second<\/pre>/);
  assert.equal(render("first\nsecond\n", "--linenos"), numbered);
  assert.equal(render("first\r\nsecond\r\n", "--linenos"), numbered);
  assert.equal(render("first\n\n", "--linenos"), numbered.replace("second", ""));
}
