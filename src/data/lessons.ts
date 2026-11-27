import type { LangId, Lesson } from '../types/gridwork';

export const LANG_ORDER: LangId[] = ['c', 'cpp', 'java', 'py', 'js'];

export const LANG_META: Record<
  LangId,
  {
    name: string;
    shortName: string;
    focus: string;
    ext: string;
    executionNote: string;
  }
> = {
  c: {
    name: 'C',
    shortName: 'C',
    focus: 'Systems & Memory Fundamentals',
    ext: 'c',
    executionNote: 'Checked by structure',
  },
  cpp: {
    name: 'C++',
    shortName: 'C++',
    focus: 'Performance & STL',
    ext: 'cpp',
    executionNote: 'Checked by structure',
  },
  java: {
    name: 'Java',
    shortName: 'Java',
    focus: 'Enterprise, JVM & Concurrency',
    ext: 'java',
    executionNote: 'Checked by structure',
  },
  py: {
    name: 'Python',
    shortName: 'Python',
    focus: 'Data Structures & Pythonic Internals',
    ext: 'py',
    executionNote: 'Checked by structure',
  },
  js: {
    name: 'JavaScript',
    shortName: 'JS',
    focus: 'Asynchronous & Web Runtime',
    ext: 'js',
    executionNote: 'Runs live in browser',
  },
};

/* =========================================================================
   JAVASCRIPT — 12 LIVE EXECUTABLE LESSONS (CORE + ALL JS CHECKLIST + DSA)
   ========================================================================= */
const JS_LESSONS: Lesson[] = [
  {
    id: 'vars',
    title: 'Variables (const & let)',
    category: 'Execution & Scope',
    fileExt: 'js',
    lede: 'A variable is a named box for a value. Use <code>const</code> when a binding will not be reassigned and <code>let</code> when it will.',
    task: 'Create a <code>const</code> named <code>language</code> holding the string <code>"JavaScript"</code>, and a <code>let</code> named <code>count</code> starting at <code>3</code>. Then add 1 to <code>count</code>.',
    starter: '// Declare your variables here\n',
    hint: 'Strings go in quotes. To add 1 you can write count = count + 1 or count++.',
    steps: [
      {
        title: 'Declare the constant',
        explanation: '<code>const</code> creates a block-scoped binding that cannot be reassigned.',
        code: 'const language = "JavaScript";',
      },
      {
        title: 'Declare the mutable variable',
        explanation: '<code>let</code> creates a block-scoped variable you can update later.',
        code: 'let count = 3;',
      },
      {
        title: 'Increment count',
        explanation: 'Add 1 and store the new value back into <code>count</code>.',
        code: 'count = count + 1;',
      },
    ],
    solution: 'const language = "JavaScript";\nlet count = 3;\ncount = count + 1;',
    tests: (r) => [
      ['language is "JavaScript"', r.ev('language') === 'JavaScript'],
      ['count ends up as 4', r.ev('count') === 4],
    ],
  },
  {
    id: 'log',
    title: 'Printing output',
    category: 'Control Flow & Functions',
    fileExt: 'js',
    lede: '<code>console.log()</code> prints values to the output panel so you can inspect runtime behavior.',
    task: 'Print the text <code>Hello, world</code>, then print the result of <code>6 * 7</code> on its own line.',
    starter: '// Print two lines\n',
    hint: 'Call console.log twice. Math expressions evaluate before printing.',
    steps: [
      {
        title: 'Print the text',
        explanation: 'Wrap text in quotes and pass it to <code>console.log</code>.',
        code: 'console.log("Hello, world");',
      },
      {
        title: 'Print the calculation',
        explanation: 'JavaScript evaluates <code>6 * 7</code> to 42 and prints it.',
        code: 'console.log(6 * 7);',
      },
    ],
    solution: 'console.log("Hello, world");\nconsole.log(6 * 7);',
    tests: (r) => [
      ['first line is Hello, world', r.logs[0] === 'Hello, world'],
      ['second line is 42', r.logs[1] === '42'],
    ],
  },
  {
    id: 'fn',
    title: 'Functions & Scope',
    category: 'Control Flow & Functions',
    fileExt: 'js',
    lede: 'Functions package reusable logic, accept arguments by value (or shared reference for objects), and return results cleanly.',
    task: 'Write a function <code>double(n)</code> that returns <code>n</code> multiplied by 2.',
    starter: 'function double(n) {\n  // your code\n}\n',
    hint: 'Replace the comment with: return n * 2;',
    steps: [
      {
        title: 'Use the parameter n',
        explanation: 'Multiply the input parameter <code>n</code> by 2.',
        code: 'n * 2',
      },
      {
        title: 'Return the computed value',
        explanation: 'Without <code>return</code>, a JavaScript function returns <code>undefined</code>.',
        code: 'function double(n) {\n  return n * 2;\n}',
      },
    ],
    solution: 'function double(n) {\n  return n * 2;\n}',
    tests: (r) => [
      ['double(4) returns 8', r.ev('double(4)') === 8],
      ['double(-3) returns -6', r.ev('double(-3)') === -6],
      ['double(0) returns 0', r.ev('double(0)') === 0],
    ],
  },
  {
    id: 'if',
    title: 'Conditionals & Branching',
    category: 'Control Flow & Functions',
    fileExt: 'js',
    lede: '<code>if</code> / <code>else</code> branches execution order. Checking the strictest condition first prevents shadowed branches.',
    task: 'Write <code>fizz(n)</code>: return <code>"Fizz"</code> if n is divisible by 3, <code>"Buzz"</code> if by 5, <code>"FizzBuzz"</code> if by both, otherwise return n.',
    starter: 'function fizz(n) {\n  \n}\n',
    hint: 'Check n % 15 === 0 first, then % 3, then % 5, then return n.',
    steps: [
      {
        title: 'Handle the combined condition first',
        explanation: 'Numbers divisible by both 3 and 5 are divisible by 15.',
        code: 'if (n % 15 === 0) return "FizzBuzz";',
      },
      {
        title: 'Handle single divisors and fallback',
        explanation: 'Check 3, then 5, and return <code>n</code> if neither matches.',
        code: 'if (n % 3 === 0) return "Fizz";\nif (n % 5 === 0) return "Buzz";\nreturn n;',
      },
    ],
    solution:
      'function fizz(n) {\n  if (n % 15 === 0) return "FizzBuzz";\n  if (n % 3 === 0) return "Fizz";\n  if (n % 5 === 0) return "Buzz";\n  return n;\n}',
    tests: (r) => [
      ['fizz(3) is "Fizz"', r.ev('fizz(3)') === 'Fizz'],
      ['fizz(10) is "Buzz"', r.ev('fizz(10)') === 'Buzz'],
      ['fizz(30) is "FizzBuzz"', r.ev('fizz(30)') === 'FizzBuzz'],
      ['fizz(7) is 7', r.ev('fizz(7)') === 7],
    ],
  },
  {
    id: 'arr',
    title: 'Arrays, filter & reduce',
    category: 'Type Coercion & Arrays',
    fileExt: 'js',
    lede: 'Higher-order array methods like <code>filter</code>, <code>map</code>, and <code>reduce</code> transform data declaratively without mutating the source array.',
    task: 'Write <code>sumEven(nums)</code> that returns the sum of only the even numbers in <code>nums</code>.',
    starter: 'function sumEven(nums) {\n  \n}\n',
    hint: 'Use nums.filter(n => n % 2 === 0).reduce((a, b) => a + b, 0).',
    steps: [
      {
        title: 'Filter even numbers',
        explanation: 'Keep only numbers where <code>n % 2 === 0</code>.',
        code: 'nums.filter(n => n % 2 === 0)',
      },
      {
        title: 'Reduce to a sum',
        explanation: 'Pass initial total <code>0</code> so empty arrays safely return 0.',
        code: 'return nums.filter(n => n % 2 === 0).reduce((a, b) => a + b, 0);',
      },
    ],
    solution:
      'function sumEven(nums) {\n  return nums.filter(n => n % 2 === 0).reduce((a, b) => a + b, 0);\n}',
    tests: (r) => [
      ['sumEven([1,2,3,4]) is 6', r.ev('sumEven([1,2,3,4])') === 6],
      ['sumEven([5,7]) is 0', r.ev('sumEven([5,7])') === 0],
      ['sumEven([]) is 0', r.ev('sumEven([])') === 0],
    ],
  },
  {
    id: 'str',
    title: 'Strings & Two-Pointer Reverse',
    category: 'Universal DSA',
    fileExt: 'js',
    lede: 'Strings are immutable in JavaScript, so reversing them involves splitting into characters or scanning from the end in O(n) time.',
    task: 'Write <code>reverse(str)</code> that returns the string backwards. <code>reverse("abc")</code> should return <code>"cba"</code>.',
    starter: 'function reverse(str) {\n  \n}\n',
    hint: 'Chain split(""), reverse(), and join("").',
    steps: [
      {
        title: 'Split, reverse, and join',
        explanation: 'Convert the string into a character array, reverse it, and join back.',
        code: 'return str.split("").reverse().join("");',
      },
    ],
    solution: 'function reverse(str) {\n  return str.split("").reverse().join("");\n}',
    tests: (r) => [
      ['reverse("abc") is "cba"', r.ev("reverse('abc')") === 'cba'],
      ['reverse("") is ""', r.ev("reverse('')") === ''],
      ['reverse("Gridwork") is "krowdirG"', r.ev("reverse('Gridwork')") === 'krowdirG'],
    ],
  },
  {
    id: 'obj',
    title: 'Hash Maps & Frequency Count',
    category: 'Universal DSA',
    fileExt: 'js',
    lede: 'Objects and <code>Map</code> provide O(1) average lookup, powering frequency-counting interview problems.',
    task: 'Write <code>countWords(text)</code> that returns an object counting each lowercase word. <code>countWords("a b a")</code> gives <code>{a: 2, b: 1}</code>.',
    starter: 'function countWords(text) {\n  const counts = {};\n  \n  return counts;\n}\n',
    hint: 'Trim and split on spaces, skip empty strings, and increment counts[w] = (counts[w] || 0) + 1.',
    steps: [
      {
        title: 'Normalize and split words',
        explanation: 'Lowercase and split by spaces to inspect each word.',
        code: 'for (const w of text.toLowerCase().split(" ")) {\n  if (!w) continue;\n  counts[w] = (counts[w] || 0) + 1;\n}',
      },
    ],
    solution:
      'function countWords(text) {\n  const counts = {};\n  for (const w of text.toLowerCase().split(" ")) {\n    if (!w) continue;\n    counts[w] = (counts[w] || 0) + 1;\n  }\n  return counts;\n}',
    tests: (r) => [
      ['counts "a b a" as {a:2, b:1}', r.ev("JSON.stringify(countWords('a b a')) === JSON.stringify({a:2,b:1})") === true],
      ['ignores letter case', r.ev("countWords('Go go GO').go === 3") === true],
      ['handles empty string', r.ev("Object.keys(countWords('')).length === 0") === true],
    ],
  },
  {
    id: 'closures-this',
    title: 'Closures & this (call, apply, bind)',
    category: 'Execution & Scope',
    fileExt: 'js',
    lede: 'Closures capture outer lexical variables even after the outer function returns. <code>bind</code> permanently fixes a function’s <code>this</code> context.',
    task: 'Write <code>makeCounter(start)</code> returning a closure function that increments and returns the count each call, AND write <code>bindGreeting(user)</code> that binds <code>greet</code> to <code>user</code> so calling it returns <code>"Hi, " + user.name</code>.',
    starter:
      'function greet() {\n  return "Hi, " + this.name;\n}\n\nfunction makeCounter(start = 0) {\n  // return a closure that increments and returns count\n}\n\nfunction bindGreeting(user) {\n  // return greet bound to user\n}\n',
    hint: 'Keep let n = start inside makeCounter and return () => ++n. For bindGreeting, return greet.bind(user).',
    steps: [
      {
        title: 'Capture state in a closure',
        explanation: 'Declare <code>let n = start;</code> inside <code>makeCounter</code> and return an inner function that increments and returns <code>n</code>.',
        code: 'function makeCounter(start = 0) {\n  let n = start;\n  return () => ++n;\n}',
      },
      {
        title: 'Bind `this` explicitly',
        explanation: '<code>greet.bind(user)</code> returns a new function whose <code>this</code> is always <code>user</code>.',
        code: 'function bindGreeting(user) {\n  return greet.bind(user);\n}',
      },
    ],
    solution:
      'function greet() {\n  return "Hi, " + this.name;\n}\n\nfunction makeCounter(start = 0) {\n  let n = start;\n  return () => ++n;\n}\n\nfunction bindGreeting(user) {\n  return greet.bind(user);\n}',
    tests: (r) => [
      ['makeCounter(10) increments privately (11, then 12)', r.ev('(() => { const c = makeCounter(10); return c() === 11 && c() === 12; })()') === true],
      ['separate counters keep independent lexical scopes', r.ev('(() => { const a = makeCounter(0); const b = makeCounter(5); a(); return a() === 2 && b() === 6; })()') === true],
      ['bindGreeting({name: "Ada"})() returns "Hi, Ada"', r.ev('bindGreeting({ name: "Ada" })() === "Hi, Ada"') === true],
    ],
  },
  {
    id: 'async-loop',
    title: 'Event Loop, Promises & async/await',
    category: 'Asynchronous JS',
    fileExt: 'js',
    lede: 'The Event Loop drains the Call Stack first, then every Microtask (Promises), and only then runs the next Callback/Macrotask (<code>setTimeout</code>).',
    task: 'Write <code>eventLoopOrder()</code> returning the execution order array <code>["sync", "microtask", "macrotask"]</code>, AND write an <code>async function fetchScore(n)</code> that awaits <code>Promise.resolve(n * 2)</code> and returns it.',
    starter:
      'function eventLoopOrder() {\n  // return the exact order: Call Stack -> Microtask Queue -> Callback Queue\n}\n\nasync function fetchScore(n) {\n  // await a resolved Promise and return n * 2\n}\n',
    hint: 'Return ["sync", "microtask", "macrotask"] from eventLoopOrder, and use const val = await Promise.resolve(n * 2); return val;.',
    steps: [
      {
        title: 'Model Event Loop priority',
        explanation: 'Synchronous Call Stack frames run first, followed by Microtasks (Promise callbacks), then Macrotasks (setTimeout).',
        code: 'function eventLoopOrder() {\n  return ["sync", "microtask", "macrotask"];\n}',
      },
      {
        title: 'Write an async function with await',
        explanation: 'An <code>async</code> function always returns a Promise and pauses cleanly at <code>await</code>.',
        code: 'async function fetchScore(n) {\n  const val = await Promise.resolve(n * 2);\n  return val;\n}',
      },
    ],
    solution:
      'function eventLoopOrder() {\n  return ["sync", "microtask", "macrotask"];\n}\n\nasync function fetchScore(n) {\n  const val = await Promise.resolve(n * 2);\n  return val;\n}',
    tests: (r) => [
      ['eventLoopOrder() returns ["sync", "microtask", "macrotask"]', r.ev('JSON.stringify(eventLoopOrder()) === JSON.stringify(["sync","microtask","macrotask"])') === true],
      ['fetchScore is an async function returning a Promise', r.ev('fetchScore(5) instanceof Promise') === true],
      ['fetchScore uses await internally', r.ev('/await\\s+/.test(fetchScore.toString())') === true],
    ],
  },
  {
    id: 'proto-copy',
    title: 'Prototypes, OOP Classes & Deep Copy',
    category: 'Objects & Prototypes',
    fileExt: 'js',
    lede: 'JavaScript uses prototypal inheritance (exposed cleanly via <code>class</code>/<code>extends</code>). Spread creates a shallow copy; <code>structuredClone</code> performs a true deep copy.',
    task: 'Create a <code>Shape</code> base class and a <code>Square extends Shape</code> with <code>area()</code> returning <code>side * side</code>. Also write <code>deepClone(obj)</code> using <code>structuredClone</code> and <code>mergeConfig(base, extra)</code> using spread <code>{ ...base, ...extra }</code>.',
    starter:
      'class Shape {\n  area() { return 0; }\n}\n\nclass Square extends Shape {\n  constructor(side) {\n    super();\n    this.side = side;\n  }\n  // override area()\n}\n\nfunction deepClone(obj) {\n  \n}\n\nfunction mergeConfig(base, extra) {\n  \n}\n',
    hint: 'Override area() { return this.side * this.side; }, return structuredClone(obj), and return { ...base, ...extra }.',
    steps: [
      {
        title: 'Override area() on Square',
        explanation: 'Polymorphism dispatches <code>area()</code> through <code>Square.prototype</code>.',
        code: 'area() {\n  return this.side * this.side;\n}',
      },
      {
        title: 'Deep clone nested objects',
        explanation: '<code>structuredClone(obj)</code> clones nested references safely.',
        code: 'function deepClone(obj) {\n  return structuredClone(obj);\n}',
      },
      {
        title: 'Merge with object spread',
        explanation: 'Spread merges shallow properties cleanly without mutating <code>base</code>.',
        code: 'function mergeConfig(base, extra) {\n  return { ...base, ...extra };\n}',
      },
    ],
    solution:
      'class Shape {\n  area() { return 0; }\n}\n\nclass Square extends Shape {\n  constructor(side) {\n    super();\n    this.side = side;\n  }\n  area() {\n    return this.side * this.side;\n  }\n}\n\nfunction deepClone(obj) {\n  return structuredClone(obj);\n}\n\nfunction mergeConfig(base, extra) {\n  return { ...base, ...extra };\n}',
    tests: (r) => [
      ['Square inherits from Shape and computes area(4) = 16', r.ev('(() => { const s = new Square(4); return s instanceof Shape && s.area() === 16; })()') === true],
      ['deepClone isolates nested objects', r.ev('(() => { const a = { meta: { v: 1 } }; const b = deepClone(a); b.meta.v = 9; return a.meta.v === 1; })()') === true],
      ['mergeConfig merges without mutating base', r.ev('(() => { const b = { a: 1 }; const m = mergeConfig(b, { b: 2 }); return m.a === 1 && m.b === 2 && !("b" in b); })()') === true],
    ],
  },
  {
    id: 'coercion-hof',
    title: 'Strict Equality (===), Truthy/Falsy & map',
    category: 'Type Coercion & Arrays',
    fileExt: 'js',
    lede: 'Always prefer <code>===</code> to avoid implicit coercion bugs, and understand JavaScript’s 8 falsy values when filtering arrays.',
    task: 'Write <code>strictEqual(a, b)</code> using <code>===</code>, and write <code>compactUpper(items)</code> that removes falsy values using <code>filter(Boolean)</code> and uppercases each remaining string using <code>map</code>.',
    starter:
      'function strictEqual(a, b) {\n  \n}\n\nfunction compactUpper(items) {\n  \n}\n',
    hint: 'Return a === b for strictEqual, and items.filter(Boolean).map(s => String(s).toUpperCase()) for compactUpper.',
    steps: [
      {
        title: 'Compare without type coercion',
        explanation: '<code>===</code> returns false for <code>0 === "0"</code> and <code>null === undefined</code>.',
        code: 'function strictEqual(a, b) {\n  return a === b;\n}',
      },
      {
        title: 'Filter falsy values and map to uppercase',
        explanation: '<code>filter(Boolean)</code> strips <code>""</code>, <code>null</code>, <code>undefined</code>, <code>0</code>, <code>false</code>, and <code>NaN</code>.',
        code: 'function compactUpper(items) {\n  return items.filter(Boolean).map(s => String(s).toUpperCase());\n}',
      },
    ],
    solution:
      'function strictEqual(a, b) {\n  return a === b;\n}\n\nfunction compactUpper(items) {\n  return items.filter(Boolean).map(s => String(s).toUpperCase());\n}',
    tests: (r) => [
      ['strictEqual(0, "0") is false', r.ev('strictEqual(0, "0")') === false],
      ['strictEqual(5, 5) is true', r.ev('strictEqual(5, 5)') === true],
      ['compactUpper removes falsy entries & uppercases', r.ev('JSON.stringify(compactUpper(["js", "", null, "py", 0, undefined])) === JSON.stringify(["JS","PY"])') === true],
    ],
  },
  {
    id: 'dsa-stack-bsearch',
    title: 'DSA: Valid Brackets (Stack) & Binary Search',
    category: 'Universal DSA',
    fileExt: 'js',
    lede: 'Stacks enforce LIFO matching in O(n) time; Binary Search halves a sorted array each step for O(log n) lookup.',
    task: 'Write <code>isBalanced(s)</code> using a stack to verify parentheses <code>()</code>, <code>[]</code>, <code>{}</code>, AND write <code>binarySearch(nums, target)</code> returning the index or <code>-1</code>.',
    starter:
      'function isBalanced(s) {\n  const stack = [];\n  \n}\n\nfunction binarySearch(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  \n}\n',
    hint: 'Push opening brackets onto stack and check the matching opener when popping on a closer. In binarySearch, compute mid = Math.floor((lo + hi) / 2).',
    steps: [
      {
        title: 'Match brackets with a LIFO stack',
        explanation: 'Map each closing bracket to its expected opener and verify <code>stack.pop()</code>.',
        code: 'function isBalanced(s) {\n  const stack = [];\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  for (const ch of s) {\n    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);\n    else if (pairs[ch] && stack.pop() !== pairs[ch]) return false;\n  }\n  return stack.length === 0;\n}',
      },
      {
        title: 'Search sorted array in O(log n)',
        explanation: 'Narrow <code>lo</code> or <code>hi</code> around <code>mid</code> until found or empty.',
        code: 'function binarySearch(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
      },
    ],
    solution:
      'function isBalanced(s) {\n  const stack = [];\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  for (const ch of s) {\n    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);\n    else if (pairs[ch] && stack.pop() !== pairs[ch]) return false;\n  }\n  return stack.length === 0;\n}\n\nfunction binarySearch(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
    tests: (r) => [
      ['isBalanced("({[]})") is true', r.ev('isBalanced("({[]})")') === true],
      ['isBalanced("([)]") is false', r.ev('isBalanced("([)]")') === false],
      ['binarySearch([2,5,8,12,20], 12) returns 3', r.ev('binarySearch([2,5,8,12,20], 12)') === 3],
      ['binarySearch([2,5,8], 9) returns -1', r.ev('binarySearch([2,5,8], 9)') === -1],
    ],
  },
];

/* =========================================================================
   C — 10 LESSONS (UNIVERSAL CORE + ALL 4 C INTERVIEW CHECKLIST CATEGORIES)
   ========================================================================= */
const C_LESSONS: Lesson[] = [
  {
    id: 'c-io',
    title: 'printf, Loops & Control Flow',
    category: 'Control Flow & Functions',
    fileExt: 'c',
    lede: 'C starts execution at <code>main()</code>, formats output with <code>printf</code>, and compiles directly to native machine code.',
    task: 'Write a <code>main</code> function that loops <code>i</code> from 1 to 3 and prints each value with <code>printf("%d\\n", i)</code>, then returns <code>0</code>.',
    starter: '#include <stdio.h>\n\nint main(void) {\n  // loop 1..3 and print\n  return 0;\n}\n',
    hint: 'Use for (int i = 1; i <= 3; i++) { printf("%d\\n", i); }.',
    steps: [
      {
        title: 'Write a for loop from 1 to 3',
        explanation: 'Initialize <code>int i = 1</code> and continue while <code>i <= 3</code>.',
        code: 'for (int i = 1; i <= 3; i++) {\n  printf("%d\\n", i);\n}',
      },
    ],
    solution:
      '#include <stdio.h>\n\nint main(void) {\n  for (int i = 1; i <= 3; i++) {\n    printf("%d\\n", i);\n  }\n  return 0;\n}',
    checks: [
      { label: 'includes <stdio.h>', patterns: ['#include<stdio.h>'] },
      { label: 'uses a for loop', patterns: ['for(int i=1', 'for(i=1'] },
      { label: 'calls printf with %d', patterns: ['printf("%d'] },
      { label: 'returns 0 from main', patterns: ['return0;'] },
    ],
    expectedOutput: '1\n2\n3',
  },
  {
    id: 'c-swap',
    title: 'Pointers & Pointer Arithmetic',
    category: 'Pointers & Memory',
    fileExt: 'c',
    lede: 'C passes arguments by value. Passing addresses (<code>&</code>) and dereferencing (<code>*</code>) lets functions mutate caller memory; <code>*(p + i)</code> advances by <code>i * sizeof(T)</code>.',
    task: 'Write <code>swap(int *a, int *b)</code> to exchange two integers in place, and write <code>second(int *arr)</code> returning <code>*(arr + 1)</code>.',
    starter: 'void swap(int *a, int *b) {\n  // swap values via pointers\n}\n\nint second(int *arr) {\n  // return element at offset 1 using pointer arithmetic\n}\n',
    hint: 'Store int tmp = *a; *a = *b; *b = tmp; and return *(arr + 1);.',
    steps: [
      {
        title: 'Swap through dereferenced pointers',
        explanation: 'Save <code>*a</code> in a temporary int before overwriting it.',
        code: 'int tmp = *a;\n*a = *b;\n*b = tmp;',
      },
      {
        title: 'Use pointer arithmetic',
        explanation: '<code>*(arr + 1)</code> steps by <code>sizeof(int)</code> bytes to read the second element.',
        code: 'return *(arr + 1);',
      },
    ],
    solution:
      'void swap(int *a, int *b) {\n  int tmp = *a;\n  *a = *b;\n  *b = tmp;\n}\n\nint second(int *arr) {\n  return *(arr + 1);\n}',
    checks: [
      { label: 'saves *a into a temp variable', patterns: ['=*a;'] },
      { label: 'assigns *a = *b', patterns: ['*a=*b;'] },
      { label: 'assigns *b = temp', patterns: ['*b=tmp;', '*b=temp;', '*b=t;'] },
      { label: 'uses pointer arithmetic *(arr + 1)', patterns: ['*(arr+1)', '*(p+1)'] },
    ],
    expectedOutput: 'swapped values & second element via *(arr + 1)',
  },
  {
    id: 'c-malloc',
    title: 'Heap Allocation (malloc, calloc, realloc, free)',
    category: 'Pointers & Memory',
    fileExt: 'c',
    lede: 'Dynamic heap memory lives until you call <code>free()</code>. Always check for <code>NULL</code> and clear freed pointers to avoid dangling references.',
    task: 'Allocate 4 zeroed ints with <code>calloc</code>, grow to 8 ints safely with <code>realloc</code> via a temp pointer, then <code>free</code> the buffer and set it to <code>NULL</code>.',
    starter:
      '#include <stdlib.h>\n\nint main(void) {\n  // 1. calloc 4 ints\n  // 2. realloc to 8 ints via tmp\n  // 3. free and set pointer to NULL\n  return 0;\n}\n',
    hint: 'int *buf = calloc(4, sizeof(int)); int *tmp = realloc(buf, 8 * sizeof(int)); if (tmp) buf = tmp; free(buf); buf = NULL;',
    steps: [
      {
        title: 'Zero-allocate with calloc',
        explanation: '<code>calloc(count, size)</code> zeroes every byte unlike <code>malloc</code>.',
        code: 'int *buf = calloc(4, sizeof(int));\nif (!buf) return 1;',
      },
      {
        title: 'Resize safely with realloc',
        explanation: 'Capture into <code>tmp</code> first so you do not leak <code>buf</code> if allocation fails.',
        code: 'int *tmp = realloc(buf, 8 * sizeof(int));\nif (tmp) buf = tmp;',
      },
      {
        title: 'Free and neutralize dangling pointer',
        explanation: 'Release heap memory and set <code>buf = NULL</code>.',
        code: 'free(buf);\nbuf = NULL;',
      },
    ],
    solution:
      '#include <stdlib.h>\n\nint main(void) {\n  int *buf = calloc(4, sizeof(int));\n  if (!buf) return 1;\n  int *tmp = realloc(buf, 8 * sizeof(int));\n  if (tmp) buf = tmp;\n  free(buf);\n  buf = NULL;\n  return 0;\n}',
    checks: [
      { label: 'uses calloc with sizeof(int)', patterns: ['calloc(4,sizeof(int))', 'malloc('] },
      { label: 'resizes with realloc', patterns: ['realloc('] },
      { label: 'releases memory with free()', patterns: ['free(buf);', 'free(p);'] },
      { label: 'sets freed pointer to NULL', patterns: ['=NULL;'] },
    ],
    expectedOutput: 'Zero leaks, zero dangling pointers',
  },
  {
    id: 'c-layout',
    title: 'Memory Layout: Stack, Heap, Data & BSS',
    category: 'Memory Layout',
    fileExt: 'c',
    lede: 'A C process organizes virtual memory into Text (code), Data (initialized globals), BSS (zeroed globals), Heap (<code>malloc</code>), and Stack (local frames).',
    task: 'Declare an initialized global <code>int data_var = 42;</code> (Data segment), an uninitialized global <code>int bss_var;</code> (BSS), a stack local <code>int stack_var = 1;</code>, and a heap integer via <code>malloc(sizeof(int))</code>, then <code>free</code> it.',
    starter:
      '#include <stdlib.h>\n\n// global Data and BSS variables here\n\nint main(void) {\n  // stack local and heap allocation here\n  return 0;\n}\n',
    hint: 'Put int data_var = 42; and int bss_var; above main(). Inside main, declare int stack_var = 1; and int *heap_var = malloc(sizeof(int)); free(heap_var);.',
    steps: [
      {
        title: 'Place globals in Data and BSS',
        explanation: 'Initialized globals go to the Data segment; zero-initialized globals go to BSS.',
        code: 'int data_var = 42;\nint bss_var;',
      },
      {
        title: 'Allocate on Stack and Heap',
        explanation: 'Local variables live on the Stack frame; <code>malloc</code> allocates on the Heap.',
        code: 'int stack_var = 1;\nint *heap_var = malloc(sizeof(int));\nfree(heap_var);',
      },
    ],
    solution:
      '#include <stdlib.h>\n\nint data_var = 42;\nint bss_var;\n\nint main(void) {\n  int stack_var = 1;\n  int *heap_var = malloc(sizeof(int));\n  if (heap_var) {\n    *heap_var = data_var + stack_var;\n    free(heap_var);\n  }\n  return 0;\n}',
    checks: [
      { label: 'declares initialized Data global', patterns: ['intdata_var=42;'] },
      { label: 'declares uninitialized BSS global', patterns: ['intbss_var;'] },
      { label: 'declares a Stack local variable', patterns: ['intstack_var='] },
      { label: 'allocates and frees Heap memory', patterns: ['malloc(sizeof(int))'] },
    ],
    expectedOutput: 'Data, BSS, Stack, and Heap segments placed accurately',
  },
  {
    id: 'c-keywords',
    title: 'Keywords: static, const, volatile & extern',
    category: 'Keywords & Preprocessor',
    fileExt: 'c',
    lede: '<code>static</code> persists locals or hides file globals, <code>const</code> prevents writes, <code>volatile</code> disables register caching (hardware/ISRs), and <code>extern</code> references another translation unit.',
    task: 'Declare <code>extern int shared_flag;</code>, a <code>const int MAX_RETRY = 3;</code>, a <code>volatile int *hw_reg;</code>, and a function <code>nextId()</code> with a <code>static int id = 0;</code> that returns <code>++id</code>.',
    starter:
      '// declare extern, const, volatile pointer, and static counter function\n',
    hint: 'Write extern int shared_flag; const int MAX_RETRY = 3; volatile int *hw_reg; and int nextId(void) { static int id = 0; return ++id; }.',
    steps: [
      {
        title: 'Declare linkage and qualifiers',
        explanation: 'Use <code>extern</code>, <code>const</code>, and <code>volatile</code>.',
        code: 'extern int shared_flag;\nconst int MAX_RETRY = 3;\nvolatile int *hw_reg;',
      },
      {
        title: 'Persist local state with static',
        explanation: '<code>static int id = 0;</code> initializes once and keeps its value across calls.',
        code: 'int nextId(void) {\n  static int id = 0;\n  return ++id;\n}',
      },
    ],
    solution:
      'extern int shared_flag;\nconst int MAX_RETRY = 3;\nvolatile int *hw_reg;\n\nint nextId(void) {\n  static int id = 0;\n  return ++id;\n}',
    checks: [
      { label: 'declares extern symbol', patterns: ['externint'] },
      { label: 'declares const value', patterns: ['constint'] },
      { label: 'declares volatile pointer', patterns: ['volatileint*'] },
      { label: 'uses static local variable in function', patterns: ['staticintid=0;'] },
    ],
    expectedOutput: 'nextId() -> 1, 2, 3 across calls',
  },
  {
    id: 'c-macros',
    title: '#define Macros vs. static inline Functions',
    category: 'Keywords & Preprocessor',
    fileExt: 'c',
    lede: 'Preprocessor macros perform raw text substitution and can double-evaluate side effects like <code>SQ(i++)</code>. <code>static inline</code> functions are type-safe and evaluate arguments once.',
    task: 'Define a parenthesized macro <code>#define MAX_BUF 64</code> and a type-safe <code>static inline int square(int x)</code> returning <code>x * x</code>.',
    starter:
      '// Define MAX_BUF macro and static inline square function\n',
    hint: 'Write #define MAX_BUF 64 and static inline int square(int x) { return x * x; }.',
    steps: [
      {
        title: 'Define a constant macro',
        explanation: 'Constants are safe with <code>#define</code>; avoid function-like macros with side effects.',
        code: '#define MAX_BUF 64',
      },
      {
        title: 'Write a static inline helper',
        explanation: 'Compiler checks types and evaluates <code>x</code> exactly once.',
        code: 'static inline int square(int x) {\n  return x * x;\n}',
      },
    ],
    solution:
      '#define MAX_BUF 64\n\nstatic inline int square(int x) {\n  return x * x;\n}',
    checks: [
      { label: 'defines MAX_BUF preprocessor macro', patterns: ['#defineMAX_BUF64'] },
      { label: 'declares static inline function', patterns: ['staticinlineintsquare(intx)'] },
      { label: 'returns x * x', patterns: ['returnx*x;'] },
    ],
    expectedOutput: 'square(i++) evaluates i++ only once',
  },
  {
    id: 'c-struct',
    title: 'struct, union (Padding) & enum',
    category: 'User-Defined Types',
    fileExt: 'c',
    lede: 'A <code>struct</code> gives each field its own aligned offset (order largest-to-smallest to minimize padding); a <code>union</code> overlays all fields at offset 0; an <code>enum</code> names integer states.',
    task: 'Define <code>enum Status { OK, ERR };</code>, a padded-minimal <code>struct Packet { int id; char tag; };</code>, and a <code>union Value { int i; float f; };</code>.',
    starter:
      '// Define enum Status, struct Packet, and union Value\n',
    hint: 'Order int before char in struct Packet, overlay int i and float f in union Value, and declare enum Status { OK, ERR };.',
    steps: [
      {
        title: 'Declare enum Status',
        explanation: 'Named integer constants start at 0 (<code>OK = 0, ERR = 1</code>).',
        code: 'enum Status { OK, ERR };',
      },
      {
        title: 'Define struct Packet & union Value',
        explanation: 'Struct fields occupy distinct offsets; union members share the same 4 bytes.',
        code: 'struct Packet {\n  int id;\n  char tag;\n};\n\nunion Value {\n  int i;\n  float f;\n};',
      },
    ],
    solution:
      'enum Status { OK, ERR };\n\nstruct Packet {\n  int id;\n  char tag;\n};\n\nunion Value {\n  int i;\n  float f;\n};',
    checks: [
      { label: 'defines enum Status', patterns: ['enumStatus{'] },
      { label: 'defines struct Packet with int & char', patterns: ['structPacket{'] },
      { label: 'defines union Value sharing memory', patterns: ['unionValue{'] },
    ],
    expectedOutput: 'sizeof(union Value) == 4, sizeof(struct Packet) == 8',
  },
  {
    id: 'c-strings',
    title: 'Arrays & Null-Terminated Strings (DSA)',
    category: 'Universal DSA',
    fileExt: 'c',
    lede: 'C strings end with <code>\'\\0\'</code>. Two-pointer reversal swaps characters from both ends in-place in O(n) time and O(1) extra space.',
    task: 'Write <code>reverseStr(char *s)</code> using <code>strlen</code> and a two-pointer <code>while (l < r)</code> loop to reverse <code>s</code> in place.',
    starter:
      '#include <string.h>\n\nvoid reverseStr(char *s) {\n  // use two pointers l and r\n}\n',
    hint: 'Set int l = 0, r = (int)strlen(s) - 1; while (l < r) { char tmp = s[l]; s[l++] = s[r]; s[r--] = tmp; }.',
    steps: [
      {
        title: 'Initialize left and right indices',
        explanation: 'Start <code>l = 0</code> and <code>r = strlen(s) - 1</code>.',
        code: 'int l = 0, r = (int)strlen(s) - 1;',
      },
      {
        title: 'Swap inward until pointers meet',
        explanation: 'Each iteration swaps <code>s[l]</code> and <code>s[r]</code> in O(1) space.',
        code: 'while (l < r) {\n  char tmp = s[l];\n  s[l++] = s[r];\n  s[r--] = tmp;\n}',
      },
    ],
    solution:
      '#include <string.h>\n\nvoid reverseStr(char *s) {\n  int l = 0, r = (int)strlen(s) - 1;\n  while (l < r) {\n    char tmp = s[l];\n    s[l++] = s[r];\n    s[r--] = tmp;\n  }\n}',
    checks: [
      { label: 'computes string length with strlen', patterns: ['strlen(s)'] },
      { label: 'uses two-pointer while loop', patterns: ['while(l<r)', 'while(left<right)'] },
      { label: 'swaps characters in place', patterns: ['s[l++]=s[r]', 's[l]=s[r]'] },
    ],
    expectedOutput: '"grid" -> "dirg" in O(n) time, O(1) space',
  },
  {
    id: 'c-linkedlist',
    title: 'Linked List Traversal (DSA)',
    category: 'Universal DSA',
    fileExt: 'c',
    lede: 'Linked lists connect heap nodes via self-referential <code>struct Node *next</code> pointers, ending in <code>NULL</code>.',
    task: 'Define <code>struct Node { int val; struct Node *next; };</code> and write <code>listLength(struct Node *head)</code> that walks <code>cur = cur->next</code> and returns the count.',
    starter:
      '#include <stddef.h>\n\nstruct Node {\n  int val;\n  struct Node *next;\n};\n\nint listLength(struct Node *head) {\n  // traverse until NULL and return count\n}\n',
    hint: 'Loop while (head != NULL) { count++; head = head->next; } and return count.',
    steps: [
      {
        title: 'Walk next pointers until NULL',
        explanation: 'Advance via arrow syntax <code>head = head->next</code>.',
        code: 'int count = 0;\nwhile (head != NULL) {\n  count++;\n  head = head->next;\n}\nreturn count;',
      },
    ],
    solution:
      '#include <stddef.h>\n\nstruct Node {\n  int val;\n  struct Node *next;\n};\n\nint listLength(struct Node *head) {\n  int count = 0;\n  while (head != NULL) {\n    count++;\n    head = head->next;\n  }\n  return count;\n}',
    checks: [
      { label: 'checks for NULL termination', patterns: ['!=NULL', 'while(head)', 'while(cur)'] },
      { label: 'advances pointer with ->next', patterns: ['->next;'] },
      { label: 'returns accumulated count', patterns: ['returncount;', 'returnn;'] },
    ],
    expectedOutput: 'Counts all linked nodes in O(n) time, O(1) space',
  },
  {
    id: 'c-bsearch',
    title: 'Binary Search & Recursion (DSA)',
    category: 'Universal DSA',
    fileExt: 'c',
    lede: 'Binary search finds a target in a sorted array in O(log n) time. Computing <code>lo + (hi - lo) / 2</code> avoids signed integer overflow.',
    task: 'Write <code>bsearchIdx(const int *a, int n, int target)</code> using <code>while (lo <= hi)</code> and overflow-safe midpoint calculation, returning the index or <code>-1</code>.',
    starter:
      'int bsearchIdx(const int *a, int n, int target) {\n  int lo = 0, hi = n - 1;\n  // implement O(log n) binary search\n  return -1;\n}\n',
    hint: 'Inside while (lo <= hi), set int mid = lo + (hi - lo) / 2; compare a[mid] with target.',
    steps: [
      {
        title: 'Compute overflow-safe midpoint',
        explanation: '<code>lo + (hi - lo) / 2</code> never overflows 32-bit signed integers.',
        code: 'int mid = lo + (hi - lo) / 2;',
      },
      {
        title: 'Narrow the half each step',
        explanation: 'Return <code>mid</code> on hit, else adjust <code>lo = mid + 1</code> or <code>hi = mid - 1</code>.',
        code: 'if (a[mid] == target) return mid;\nif (a[mid] < target) lo = mid + 1;\nelse hi = mid - 1;',
      },
    ],
    solution:
      'int bsearchIdx(const int *a, int n, int target) {\n  int lo = 0, hi = n - 1;\n  while (lo <= hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (a[mid] == target) return mid;\n    if (a[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
    checks: [
      { label: 'loops while lo <= hi', patterns: ['while(lo<=hi)'] },
      { label: 'computes midpoint', patterns: ['mid=lo+(hi-lo)/2', 'mid=(lo+hi)/2'] },
      { label: 'checks a[mid] == target', patterns: ['a[mid]==target'] },
      { label: 'returns -1 when absent', patterns: ['return-1;'] },
    ],
    expectedOutput: 'O(log n) time, O(1) space',
  },
];

/* =========================================================================
   C++ — 10 LESSONS (UNIVERSAL CORE + ALL 4 C++ INTERVIEW CHECKLIST CATEGORIES)
   ========================================================================= */
const CPP_LESSONS: Lesson[] = [
  {
    id: 'cpp-ref',
    title: 'I/O & Pass-by-Reference (T&)',
    category: 'Control Flow & Functions',
    fileExt: 'cpp',
    lede: 'C++ references (<code>T&</code>) provide clean, non-null aliasing for pass-by-reference without manual pointer dereferencing.',
    task: 'Write <code>void scale(int &x, int factor)</code> that multiplies <code>x</code> in place, and print the result in <code>main</code> with <code>std::cout</code>.',
    starter:
      '#include <iostream>\n\nvoid scale(int &x, int factor) {\n  // mutate x in place\n}\n\nint main() {\n  int v = 7;\n  scale(v, 3);\n  std::cout << v << "\\n";\n}\n',
    hint: 'Write x *= factor; inside scale.',
    steps: [
      {
        title: 'Mutate through the reference',
        explanation: 'Because <code>x</code> is an alias to <code>v</code>, updating <code>x</code> updates the caller’s variable.',
        code: 'x *= factor;',
      },
    ],
    solution:
      '#include <iostream>\n\nvoid scale(int &x, int factor) {\n  x *= factor;\n}\n\nint main() {\n  int v = 7;\n  scale(v, 3);\n  std::cout << v << "\\n";\n}',
    checks: [
      { label: 'takes int &x by reference', patterns: ['int&x'] },
      { label: 'multiplies x by factor', patterns: ['x*=factor;', 'x=x*factor;'] },
      { label: 'prints via std::cout', patterns: ['std::cout<<'] },
    ],
    expectedOutput: '21',
  },
  {
    id: 'cpp-virtual',
    title: 'Virtual Functions, Abstract Classes & Virtual Destructor',
    category: 'OOP Internals',
    fileExt: 'cpp',
    lede: 'Polymorphic base classes use vtables/vptrs for runtime dispatch, pure virtual methods (<code>= 0</code>) for interfaces, and a <code>virtual</code> destructor for safe deletion via <code>Base*</code>.',
    task: 'Define abstract <code>struct Shape</code> with <code>virtual ~Shape() = default;</code> and <code>virtual double area() const = 0;</code>, then override <code>area()</code> in <code>struct Square : Shape</code>.',
    starter:
      'struct Shape {\n  // add virtual destructor and pure virtual area()\n};\n\nstruct Square : Shape {\n  double s;\n  explicit Square(double side) : s(side) {}\n  // override area()\n};\n',
    hint: 'Write virtual ~Shape() = default; virtual double area() const = 0; in Shape, and double area() const override { return s * s; } in Square.',
    steps: [
      {
        title: 'Define virtual destructor and pure virtual method',
        explanation: '<code>= 0</code> makes <code>Shape</code> abstract; <code>virtual ~Shape()</code> prevents derived leaks.',
        code: 'virtual ~Shape() = default;\nvirtual double area() const = 0;',
      },
      {
        title: 'Override in derived class',
        explanation: 'Always annotate with <code>override</code> so the compiler catches signature mismatches.',
        code: 'double area() const override { return s * s; }',
      },
    ],
    solution:
      'struct Shape {\n  virtual ~Shape() = default;\n  virtual double area() const = 0;\n};\n\nstruct Square : Shape {\n  double s;\n  explicit Square(double side) : s(side) {}\n  double area() const override { return s * s; }\n};',
    checks: [
      { label: 'declares virtual ~Shape() destructor', patterns: ['virtual~Shape()'] },
      { label: 'declares pure virtual area() = 0', patterns: ['virtualdoublearea()const=0;'] },
      { label: 'overrides area() with override keyword', patterns: ['override{returns*s;}', 'override'] },
    ],
    expectedOutput: 'Runtime dynamic dispatch via vtable/vptr',
  },
  {
    id: 'cpp-smart',
    title: 'RAII & Smart Pointers (unique_ptr, shared_ptr, weak_ptr)',
    category: 'Modern C++ Memory',
    fileExt: 'cpp',
    lede: 'Smart pointers automate RAII cleanup: <code>unique_ptr</code> for sole ownership, <code>shared_ptr</code> for ref-counted sharing, and <code>weak_ptr</code> to observe without creating cycles.',
    task: 'Create a <code>unique_ptr</code> with <code>std::make_unique&lt;int&gt;(10)</code>, a <code>shared_ptr</code> with <code>std::make_shared&lt;int&gt;(20)</code>, and observe it with a <code>std::weak_ptr&lt;int&gt;</code>.',
    starter:
      '#include <memory>\n\nint main() {\n  // create unique_ptr, shared_ptr, and weak_ptr\n}\n',
    hint: 'auto u = std::make_unique<int>(10); auto s = std::make_shared<int>(20); std::weak_ptr<int> w = s;',
    steps: [
      {
        title: 'Exclusive ownership with make_unique',
        explanation: 'Zero overhead over raw pointers; frees automatically at scope exit.',
        code: 'auto u = std::make_unique<int>(10);',
      },
      {
        title: 'Shared ownership + non-owning weak_ptr',
        explanation: '<code>weak_ptr</code> breaks reference cycles and locks safely via <code>w.lock()</code>.',
        code: 'auto s = std::make_shared<int>(20);\nstd::weak_ptr<int> w = s;',
      },
    ],
    solution:
      '#include <memory>\n\nint main() {\n  auto u = std::make_unique<int>(10);\n  auto s = std::make_shared<int>(20);\n  std::weak_ptr<int> w = s;\n  if (auto locked = w.lock()) {\n    return *u + *locked;\n  }\n  return 0;\n}',
    checks: [
      { label: 'includes <memory>', patterns: ['#include<memory>'] },
      { label: 'creates std::make_unique', patterns: ['std::make_unique<int>'] },
      { label: 'creates std::make_shared', patterns: ['std::make_shared<int>'] },
      { label: 'observes with std::weak_ptr', patterns: ['std::weak_ptr<int>'] },
    ],
    expectedOutput: 'Deterministic RAII cleanup, no raw delete',
  },
  {
    id: 'cpp-move',
    title: 'Move Semantics (std::move & Rvalue References)',
    category: 'Modern C++ Memory',
    fileExt: 'cpp',
    lede: '<code>std::move</code> casts an lvalue to an rvalue reference (<code>T&&</code>) so move constructors transfer ownership of heap buffers in O(1) instead of deep-copying.',
    task: 'Move a <code>std::vector&lt;int&gt;</code> named <code>src</code> into <code>dst</code> using <code>std::move</code>, and write a function signature taking an rvalue reference <code>std::string&&</code>.',
    starter:
      '#include <string>\n#include <utility>\n#include <vector>\n\nvoid consume(std::string&& text) {\n  // accept rvalue string\n}\n\nint main() {\n  std::vector<int> src = {1, 2, 3};\n  // move src into dst\n}\n',
    hint: 'Write std::vector<int> dst = std::move(src); and call consume(std::move(name));.',
    steps: [
      {
        title: 'Transfer buffer with std::move',
        explanation: '<code>dst</code> steals <code>src</code>’s internal pointer in O(1) time.',
        code: 'std::vector<int> dst = std::move(src);',
      },
      {
        title: 'Pass a moved string to rvalue parameter',
        explanation: '<code>consume(std::move(msg))</code> binds cleanly to <code>std::string&&</code>.',
        code: 'std::string msg = "grid";\nconsume(std::move(msg));',
      },
    ],
    solution:
      '#include <string>\n#include <utility>\n#include <vector>\n\nvoid consume(std::string&& text) {\n  std::string owned = std::move(text);\n}\n\nint main() {\n  std::vector<int> src = {1, 2, 3};\n  std::vector<int> dst = std::move(src);\n  std::string msg = "grid";\n  consume(std::move(msg));\n}',
    checks: [
      { label: 'accepts rvalue reference std::string&&', patterns: ['std::string&&'] },
      { label: 'moves src into dst with std::move', patterns: ['dst=std::move(src);'] },
      { label: 'calls consume with std::move', patterns: ['consume(std::move('] },
    ],
    expectedOutput: 'O(1) buffer transfer with zero deep copies',
  },
  {
    id: 'cpp-stl-seq',
    title: 'STL: vector, set & priority_queue',
    category: 'Standard Template Library (STL)',
    fileExt: 'cpp',
    lede: '<code>std::vector</code> is contiguous and cache-friendly; <code>std::set</code> keeps unique sorted items in O(log n); <code>std::priority_queue</code> maintains a binary heap (O(1) top).',
    task: 'Use a <code>std::vector&lt;int&gt;</code>, insert its items into a <code>std::set&lt;int&gt;</code> for deduplication, and push them into a <code>std::priority_queue&lt;int&gt;</code> to inspect <code>pq.top()</code>.',
    starter:
      '#include <queue>\n#include <set>\n#include <vector>\n\nint maxUnique(const std::vector<int>& nums) {\n  // populate std::set and std::priority_queue, return pq.top()\n}\n',
    hint: 'std::set<int> uniq(nums.begin(), nums.end()); std::priority_queue<int> pq; for (int n : uniq) pq.push(n); return pq.top();',
    steps: [
      {
        title: 'Deduplicate with std::set',
        explanation: 'Constructing a set from iterators keeps sorted unique keys.',
        code: 'std::set<int> uniq(nums.begin(), nums.end());',
      },
      {
        title: 'Track max with std::priority_queue',
        explanation: 'Push values and read the max in O(1) via <code>pq.top()</code>.',
        code: 'std::priority_queue<int> pq;\nfor (int n : uniq) pq.push(n);\nreturn pq.top();',
      },
    ],
    solution:
      '#include <queue>\n#include <set>\n#include <vector>\n\nint maxUnique(const std::vector<int>& nums) {\n  std::set<int> uniq(nums.begin(), nums.end());\n  std::priority_queue<int> pq;\n  for (int n : uniq) pq.push(n);\n  return pq.top();\n}',
    checks: [
      { label: 'uses std::set<int>', patterns: ['std::set<int>'] },
      { label: 'uses std::priority_queue<int>', patterns: ['std::priority_queue<int>'] },
      { label: 'pushes items and reads top()', patterns: ['pq.top()'] },
    ],
    expectedOutput: 'Deduplicates in O(n log n) and returns max via heap top()',
  },
  {
    id: 'cpp-stl-map',
    title: 'STL: map vs. unordered_map & Iterators',
    category: 'Standard Template Library (STL)',
    fileExt: 'cpp',
    lede: '<code>std::unordered_map</code> hashes keys for average O(1) lookup, whereas <code>std::map</code> keeps keys sorted in a red-black tree (O(log n)).',
    task: 'Write <code>countFreq(const std::vector&lt;std::string&gt;& words)</code> returning a <code>std::unordered_map&lt;std::string, int&gt;</code> and iterate it using <code>find</code> or range-based iterators.',
    starter:
      '#include <string>\n#include <unordered_map>\n#include <vector>\n\nstd::unordered_map<std::string, int> countFreq(const std::vector<std::string>& words) {\n  std::unordered_map<std::string, int> freq;\n  // count each word\n  return freq;\n}\n',
    hint: 'Loop for (const auto& w : words) freq[w]++; and return freq.',
    steps: [
      {
        title: 'Increment counts in unordered_map',
        explanation: '<code>freq[w]++</code> default-initializes missing keys to 0 and increments in average O(1).',
        code: 'for (const auto& w : words) {\n  freq[w]++;\n}',
      },
    ],
    solution:
      '#include <string>\n#include <unordered_map>\n#include <vector>\n\nstd::unordered_map<std::string, int> countFreq(const std::vector<std::string>& words) {\n  std::unordered_map<std::string, int> freq;\n  for (const auto& w : words) {\n    freq[w]++;\n  }\n  return freq;\n}',
    checks: [
      { label: 'uses std::unordered_map', patterns: ['std::unordered_map<std::string,int>'] },
      { label: 'loops over words by const ref', patterns: ['for(constauto&w:words)', 'for(conststd::string&w:words)'] },
      { label: 'increments frequency count', patterns: ['freq[w]++;', '++freq[w];'] },
    ],
    expectedOutput: 'Average O(1) frequency counting per word',
  },
  {
    id: 'cpp-templates',
    title: 'Generic Templates & Operator Overloading',
    category: 'Templates & Overloading',
    fileExt: 'cpp',
    lede: 'Templates generate zero-overhead type-specific code at compile time, while operator overloading lets user-defined types work cleanly with standard operators.',
    task: 'Write a generic function template <code>template &lt;typename T&gt; T maxOf(T a, T b)</code> AND overload <code>operator+</code> on <code>struct Vec2 { int x, y; }</code>.',
    starter:
      '// 1. Write template maxOf(T a, T b)\n\nstruct Vec2 {\n  int x, y;\n  // 2. Overload operator+\n};\n',
    hint: 'template <typename T> T maxOf(T a, T b) { return a > b ? a : b; } and Vec2 operator+(const Vec2& o) const { return {x + o.x, y + o.y}; }.',
    steps: [
      {
        title: 'Write the generic template',
        explanation: 'Works for any comparable type <code>T</code> at compile time.',
        code: 'template <typename T>\nT maxOf(T a, T b) {\n  return a > b ? a : b;\n}',
      },
      {
        title: 'Overload operator+ on Vec2',
        explanation: 'Mark it <code>const</code> so it does not mutate the left operand.',
        code: 'Vec2 operator+(const Vec2& o) const {\n  return {x + o.x, y + o.y};\n}',
      },
    ],
    solution:
      'template <typename T>\nT maxOf(T a, T b) {\n  return a > b ? a : b;\n}\n\nstruct Vec2 {\n  int x, y;\n  Vec2 operator+(const Vec2& o) const {\n    return {x + o.x, y + o.y};\n  }\n};',
    checks: [
      { label: 'declares template <typename T>', patterns: ['template<typenameT>', 'template<classT>'] },
      { label: 'implements maxOf', patterns: ['TmaxOf(Ta,Tb)'] },
      { label: 'overloads operator+', patterns: ['operator+(constVec2&'] },
    ],
    expectedOutput: 'Compile-time generic maxOf & Vec2 addition',
  },
  {
    id: 'cpp-oop',
    title: 'OOP: Encapsulation & const Correctness',
    category: 'Universal OOP',
    fileExt: 'cpp',
    lede: 'Encapsulation protects class invariants behind <code>private</code> members and <code>const</code> read-only getters.',
    task: 'Create a <code>class BankAccount</code> with a <code>private: double balance_ = 0;</code>, a <code>deposit(double amt)</code> guarding <code>amt > 0</code>, and a <code>double balance() const</code> getter.',
    starter:
      'class BankAccount {\n  // private balance_, public deposit & const balance()\n};\n',
    hint: 'Keep balance_ private, add if (amt > 0) balance_ += amt;, and return balance_ from double balance() const.',
    steps: [
      {
        title: 'Protect balance_ as private',
        explanation: 'Callers can only change state through validated public methods.',
        code: 'private:\n  double balance_ = 0.0;\npublic:\n  void deposit(double amt) {\n    if (amt > 0) balance_ += amt;\n  }\n  double balance() const { return balance_; }',
      },
    ],
    solution:
      'class BankAccount {\nprivate:\n  double balance_ = 0.0;\npublic:\n  void deposit(double amt) {\n    if (amt > 0) balance_ += amt;\n  }\n  double balance() const { return balance_; }\n};',
    checks: [
      { label: 'encapsulates balance_ as private', patterns: ['private:', 'doublebalance_'] },
      { label: 'validates deposit amt > 0', patterns: ['if(amt>0)'] },
      { label: 'marks getter const', patterns: ['balance()const'] },
    ],
    expectedOutput: 'Protected invariant with const-correct getter',
  },
  {
    id: 'cpp-dsa-hash',
    title: 'DSA: Two-Sum with unordered_map',
    category: 'Universal DSA',
    fileExt: 'cpp',
    lede: 'Trading O(n) space for an <code>unordered_map</code> cuts Two-Sum from O(n²) brute force down to O(n) single-pass lookup.',
    task: 'Write <code>twoSum(const std::vector&lt;int&gt;& nums, int target)</code> using an <code>unordered_map&lt;int, int&gt;</code> to return the pair of indices summing to <code>target</code>.',
    starter:
      '#include <unordered_map>\n#include <vector>\n\nstd::vector<int> twoSum(const std::vector<int>& nums, int target) {\n  std::unordered_map<int, int> seen;\n  // find complement target - nums[i]\n  return {};\n}\n',
    hint: 'For each index i, compute int need = target - nums[i]; if (seen.count(need)) return {seen[need], i}; seen[nums[i]] = i;.',
    steps: [
      {
        title: 'Check complement before inserting',
        explanation: 'Looking up <code>target - nums[i]</code> before storing <code>nums[i]</code> prevents reusing the same index twice.',
        code: 'for (int i = 0; i < (int)nums.size(); ++i) {\n  int need = target - nums[i];\n  if (seen.count(need)) return {seen[need], i};\n  seen[nums[i]] = i;\n}',
      },
    ],
    solution:
      '#include <unordered_map>\n#include <vector>\n\nstd::vector<int> twoSum(const std::vector<int>& nums, int target) {\n  std::unordered_map<int, int> seen;\n  for (int i = 0; i < (int)nums.size(); ++i) {\n    int need = target - nums[i];\n    if (seen.count(need)) return {seen[need], i};\n    seen[nums[i]] = i;\n  }\n  return {};\n}',
    checks: [
      { label: 'computes complement target - nums[i]', patterns: ['target-nums[i]'] },
      { label: 'checks hash map for complement', patterns: ['seen.count(', 'seen.find('] },
      { label: 'stores index in seen map', patterns: ['seen[nums[i]]=i;'] },
    ],
    expectedOutput: 'O(n) time, O(n) space',
  },
  {
    id: 'cpp-dsa-tree',
    title: 'DSA: Recursive Binary Tree Max Depth',
    category: 'Universal DSA',
    fileExt: 'cpp',
    lede: 'Tree problems decompose naturally via DFS recursion: handle the <code>nullptr</code> base case, then combine left and right subtrees.',
    task: 'Write <code>maxDepth(TreeNode* root)</code> returning <code>0</code> for <code>nullptr</code>, otherwise <code>1 + std::max(maxDepth(root->left), maxDepth(root->right))</code>.',
    starter:
      '#include <algorithm>\n\nstruct TreeNode {\n  int val;\n  TreeNode *left, *right;\n};\n\nint maxDepth(TreeNode* root) {\n  // base case + recursive DFS\n}\n',
    hint: 'if (!root) return 0; return 1 + std::max(maxDepth(root->left), maxDepth(root->right));',
    steps: [
      {
        title: 'Guard null base case & recurse',
        explanation: 'Each node visits once: O(n) time and O(h) call-stack space.',
        code: 'if (!root) return 0;\nreturn 1 + std::max(maxDepth(root->left), maxDepth(root->right));',
      },
    ],
    solution:
      '#include <algorithm>\n\nstruct TreeNode {\n  int val;\n  TreeNode *left, *right;\n};\n\nint maxDepth(TreeNode* root) {\n  if (!root) return 0;\n  return 1 + std::max(maxDepth(root->left), maxDepth(root->right));\n}',
    checks: [
      { label: 'handles null base case', patterns: ['if(!root)return0;', 'if(root==nullptr)return0;'] },
      { label: 'recurses on root->left and root->right', patterns: ['maxDepth(root->left)'] },
      { label: 'combines with std::max', patterns: ['std::max('] },
    ],
    expectedOutput: 'O(n) DFS traversal, O(h) recursion stack',
  },
];

/* =========================================================================
   JAVA — 10 LESSONS (UNIVERSAL CORE + ALL 4 JAVA INTERVIEW CHECKLIST CATEGORIES)
   ========================================================================= */
const JAVA_LESSONS: Lesson[] = [
  {
    id: 'java-basics',
    title: 'Control Flow, String Pool & Immutability',
    category: 'Control Flow & Functions',
    fileExt: 'java',
    lede: 'Java Strings are immutable and interned in the String Pool. Compare values with <code>.equals()</code> (never <code>==</code>) and build strings in loops with <code>StringBuilder</code>.',
    task: 'Write <code>joinWords(String[] words)</code> using <code>StringBuilder</code> and compare a literal with <code>.equals("Gridwork")</code>.',
    starter:
      'public class Strings {\n  public static String joinWords(String[] words) {\n    // use StringBuilder\n    return "";\n  }\n  public static boolean isGridwork(String s) {\n    // compare value safely without NPE\n    return false;\n  }\n}\n',
    hint: 'Append words in a loop with StringBuilder sb = new StringBuilder(); and use "Gridwork".equals(s).',
    steps: [
      {
        title: 'Build efficiently with StringBuilder',
        explanation: 'Avoids creating O(n²) temporary String objects inside loops.',
        code: 'StringBuilder sb = new StringBuilder();\nfor (String w : words) sb.append(w);\nreturn sb.toString();',
      },
      {
        title: 'Compare Strings with equals()',
        explanation: 'Calling <code>"Gridwork".equals(s)</code> safely handles <code>s == null</code>.',
        code: 'return "Gridwork".equals(s);',
      },
    ],
    solution:
      'public class Strings {\n  public static String joinWords(String[] words) {\n    StringBuilder sb = new StringBuilder();\n    for (String w : words) {\n      sb.append(w);\n    }\n    return sb.toString();\n  }\n  public static boolean isGridwork(String s) {\n    return "Gridwork".equals(s);\n  }\n}',
    checks: [
      { label: 'uses StringBuilder', patterns: ['newStringBuilder()'] },
      { label: 'appends inside loop', patterns: ['sb.append('] },
      { label: 'compares Strings with .equals()', patterns: ['.equals('] },
    ],
    expectedOutput: 'O(n) StringBuilder concatenation & null-safe equals()',
  },
  {
    id: 'java-jvm',
    title: 'JVM Memory & Try-With-Resources',
    category: 'JVM Architecture',
    fileExt: 'java',
    lede: 'Objects allocate on the shared JVM Heap while local frames live on each thread’s Stack. Replace deprecated <code>finalize()</code> with <code>AutoCloseable</code> and try-with-resources.',
    task: 'Implement <code>class Resource implements AutoCloseable</code> with a <code>close()</code> method, and open it inside a <code>try (Resource r = new Resource())</code> block.',
    starter:
      'class Resource implements AutoCloseable {\n  // implement close()\n}\n\npublic class Demo {\n  public static void run() {\n    // use try-with-resources\n  }\n}\n',
    hint: 'Add @Override public void close() {} and try (Resource r = new Resource()) { ... }.',
    steps: [
      {
        title: 'Implement AutoCloseable.close()',
        explanation: 'The JVM invokes <code>close()</code> deterministically when exiting the <code>try</code> block.',
        code: '@Override\npublic void close() {}',
      },
      {
        title: 'Acquire inside try-with-resources',
        explanation: 'Guarantees cleanup even if an exception is thrown.',
        code: 'try (Resource r = new Resource()) {\n  System.out.println(r);\n}',
      },
    ],
    solution:
      'class Resource implements AutoCloseable {\n  @Override\n  public void close() {\n    System.out.println("closed");\n  }\n}\n\npublic class Demo {\n  public static void run() {\n    try (Resource r = new Resource()) {\n      System.out.println("using " + r);\n    }\n  }\n}',
    checks: [
      { label: 'implements AutoCloseable', patterns: ['implementsAutoCloseable'] },
      { label: 'implements close()', patterns: ['publicvoidclose()'] },
      { label: 'uses try-with-resources', patterns: ['try(Resourcer=newResource())'] },
    ],
    expectedOutput: 'Deterministic cleanup instead of deprecated finalize()',
  },
  {
    id: 'java-oop',
    title: 'Interfaces vs. Abstract Classes',
    category: 'Core OOP & Types',
    fileExt: 'java',
    lede: 'A class can implement multiple <code>interface</code> contracts but extend only one <code>abstract class</code> (which can hold shared mutable state and constructors).',
    task: 'Define <code>interface Payable { double pay(); }</code>, <code>abstract class Worker</code> storing <code>protected final String name;</code>, and <code>class Engineer extends Worker implements Payable</code>.',
    starter:
      'interface Payable {\n  double pay();\n}\n\nabstract class Worker {\n  protected final String name;\n  Worker(String name) { this.name = name; }\n}\n\n// Create Engineer extending Worker and implementing Payable\n',
    hint: 'class Engineer extends Worker implements Payable { Engineer(String name) { super(name); } @Override public double pay() { return 100.0; } }',
    steps: [
      {
        title: 'Combine inheritance and interface contract',
        explanation: '<code>extends Worker</code> inherits state; <code>implements Payable</code> fulfills the contract.',
        code: 'class Engineer extends Worker implements Payable {\n  Engineer(String name) { super(name); }\n  @Override\n  public double pay() { return 100.0; }\n}',
      },
    ],
    solution:
      'interface Payable {\n  double pay();\n}\n\nabstract class Worker {\n  protected final String name;\n  Worker(String name) { this.name = name; }\n}\n\nclass Engineer extends Worker implements Payable {\n  Engineer(String name) { super(name); }\n  @Override\n  public double pay() { return 100.0; }\n}',
    checks: [
      { label: 'declares interface Payable', patterns: ['interfacePayable'] },
      { label: 'extends Worker and implements Payable', patterns: ['extendsWorkerimplementsPayable'] },
      { label: 'overrides pay()', patterns: ['publicdoublepay()'] },
    ],
    expectedOutput: 'Polymorphic Worker + Payable contract',
  },
  {
    id: 'java-contract',
    title: 'final, finally & equals()/hashCode() Contract',
    category: 'Core OOP & Types',
    fileExt: 'java',
    lede: 'If <code>a.equals(b)</code> is true, <code>a.hashCode()</code> MUST match <code>b.hashCode()</code> so <code>HashMap</code> and <code>HashSet</code> locate the same bucket.',
    task: 'Implement <code>final class UserId</code> with a <code>final int id</code> field, overriding both <code>equals(Object o)</code> and <code>hashCode()</code> using <code>Objects.hash(id)</code>.',
    starter:
      'import java.util.Objects;\n\nfinal class UserId {\n  private final int id;\n  UserId(int id) { this.id = id; }\n  // override equals and hashCode\n}\n',
    hint: 'Compare id == other.id inside equals(Object o) and return Objects.hash(id) inside hashCode().',
    steps: [
      {
        title: 'Override equals(Object o)',
        explanation: 'Check reference equality, instanceof, and compare <code>id</code>.',
        code: '@Override\npublic boolean equals(Object o) {\n  if (this == o) return true;\n  if (!(o instanceof UserId other)) return false;\n  return this.id == other.id;\n}',
      },
      {
        title: 'Override hashCode() consistently',
        explanation: 'Hash the exact same fields used in <code>equals</code>.',
        code: '@Override\npublic int hashCode() {\n  return Objects.hash(id);\n}',
      },
    ],
    solution:
      'import java.util.Objects;\n\nfinal class UserId {\n  private final int id;\n  UserId(int id) { this.id = id; }\n  @Override\n  public boolean equals(Object o) {\n    if (this == o) return true;\n    if (!(o instanceof UserId other)) return false;\n    return this.id == other.id;\n  }\n  @Override\n  public int hashCode() {\n    return Objects.hash(id);\n  }\n}',
    checks: [
      { label: 'uses final class and final field', patterns: ['finalclassUserId', 'privatefinalintid;'] },
      { label: 'overrides equals(Object o)', patterns: ['publicbooleanequals(Objecto)'] },
      { label: 'overrides hashCode() with Objects.hash', patterns: ['publicinthashCode()', 'Objects.hash(id)'] },
    ],
    expectedOutput: 'Safe as HashMap / HashSet key',
  },
  {
    id: 'java-hashmap',
    title: 'Collections: HashMap & HashSet Internals',
    category: 'Collections Framework',
    fileExt: 'java',
    lede: '<code>HashMap</code> hashes keys into buckets (treeifying chains of 8+ nodes into red-black trees in Java 8+). <code>HashSet</code> enforces uniqueness backed by a <code>HashMap</code>.',
    task: 'Write <code>wordFreq(String[] words)</code> returning a <code>Map&lt;String, Integer&gt;</code> using <code>HashMap</code> and <code>getOrDefault</code>.',
    starter:
      'import java.util.*;\n\npublic class Freq {\n  public static Map<String, Integer> wordFreq(String[] words) {\n    Map<String, Integer> map = new HashMap<>();\n    // count each word with getOrDefault\n    return map;\n  }\n}\n',
    hint: 'for (String w : words) map.put(w, map.getOrDefault(w, 0) + 1);',
    steps: [
      {
        title: 'Accumulate frequencies cleanly',
        explanation: '<code>getOrDefault(w, 0) + 1</code> avoids manual null checks.',
        code: 'for (String w : words) {\n  map.put(w, map.getOrDefault(w, 0) + 1);\n}',
      },
    ],
    solution:
      'import java.util.*;\n\npublic class Freq {\n  public static Map<String, Integer> wordFreq(String[] words) {\n    Map<String, Integer> map = new HashMap<>();\n    for (String w : words) {\n      map.put(w, map.getOrDefault(w, 0) + 1);\n    }\n    return map;\n  }\n}',
    checks: [
      { label: 'instantiates HashMap', patterns: ['newHashMap<>()'] },
      { label: 'updates counts with put + getOrDefault', patterns: ['map.put(', 'getOrDefault('] },
    ],
    expectedOutput: 'Average O(1) put/get frequency map',
  },
  {
    id: 'java-list-conc',
    title: 'ArrayList vs. LinkedList & ConcurrentHashMap',
    category: 'Collections Framework',
    fileExt: 'java',
    lede: '<code>ArrayList</code> gives O(1) indexed access; <code>ConcurrentHashMap</code> enables lock-free reads and fine-grained bucket synchronization across threads.',
    task: 'Create a thread-safe <code>ConcurrentHashMap&lt;String, Integer&gt;</code> and atomically increment a key with <code>merge(key, 1, Integer::sum)</code>.',
    starter:
      'import java.util.concurrent.ConcurrentHashMap;\n\npublic class Hits {\n  private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();\n  public void record(String path) {\n    // atomically increment count for path\n  }\n}\n',
    hint: 'Call counts.merge(path, 1, Integer::sum); inside record.',
    steps: [
      {
        title: 'Use atomic bucket update with merge()',
        explanation: '<code>merge</code> performs read-modify-write atomically per bucket without locking the entire map.',
        code: 'counts.merge(path, 1, Integer::sum);',
      },
    ],
    solution:
      'import java.util.concurrent.ConcurrentHashMap;\n\npublic class Hits {\n  private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();\n  public void record(String path) {\n    counts.merge(path, 1, Integer::sum);\n  }\n}',
    checks: [
      { label: 'uses ConcurrentHashMap', patterns: ['newConcurrentHashMap<>()'] },
      { label: 'updates atomically with merge or compute', patterns: ['counts.merge(', 'counts.compute('] },
    ],
    expectedOutput: 'Thread-safe concurrent counter without full-map locking',
  },
  {
    id: 'java-threads',
    title: 'Multithreading: Runnable, synchronized & volatile',
    category: 'Multithreading & Java 8+',
    fileExt: 'java',
    lede: 'Prefer implementing <code>Runnable</code> over extending <code>Thread</code>. Use <code>volatile</code> for cross-thread visibility and <code>synchronized</code> for mutual exclusion on compound state updates.',
    task: 'Create a <code>volatile boolean running = true;</code> flag, a <code>synchronized void increment()</code> method, and a <code>Runnable</code> task passed to <code>new Thread(task)</code>.',
    starter:
      'public class Worker {\n  // declare volatile flag, synchronized increment, and Runnable\n}\n',
    hint: 'private volatile boolean running = true; private int count = 0; public synchronized void increment() { count++; } Runnable task = () -> increment(); new Thread(task).start();',
    steps: [
      {
        title: 'Add volatile visibility & synchronized mutation',
        explanation: '<code>volatile</code> makes flag updates visible immediately; <code>synchronized</code> makes <code>count++</code> atomic.',
        code: 'private volatile boolean running = true;\nprivate int count = 0;\npublic synchronized void increment() { count++; }',
      },
      {
        title: 'Run via Runnable',
        explanation: 'Decouples the unit of work from the <code>Thread</code> lifecycle.',
        code: 'Runnable task = () -> increment();\nnew Thread(task).start();',
      },
    ],
    solution:
      'public class Worker {\n  private volatile boolean running = true;\n  private int count = 0;\n  public synchronized void increment() {\n    if (running) count++;\n  }\n  public void startTask() {\n    Runnable task = () -> increment();\n    new Thread(task).start();\n  }\n}',
    checks: [
      { label: 'declares volatile flag', patterns: ['volatileboolean'] },
      { label: 'uses synchronized method or block', patterns: ['synchronized'] },
      { label: 'uses Runnable with Thread', patterns: ['Runnable', 'newThread('] },
    ],
    expectedOutput: 'Thread-safe visibility + atomic counter',
  },
  {
    id: 'java-streams',
    title: 'Java 8+: Lambdas, Streams API & Optional',
    category: 'Multithreading & Java 8+',
    fileExt: 'java',
    lede: 'Streams run lazy functional pipelines (<code>filter</code>, <code>map</code>, <code>reduce</code>), and <code>Optional&lt;T&gt;</code> makes absent values explicit.',
    task: 'Use <code>nums.stream().filter(...).mapToInt(...).sum()</code> to sum positive numbers, and write <code>safeName(String raw)</code> using <code>Optional.ofNullable(raw).map(String::trim).orElse("Guest")</code>.',
    starter:
      'import java.util.*;\n\npublic class Java8 {\n  public static int sumPositive(List<Integer> nums) {\n    // use stream().filter().mapToInt().sum()\n    return 0;\n  }\n  public static String safeName(String raw) {\n    // use Optional.ofNullable\n    return "";\n  }\n}\n',
    hint: 'nums.stream().filter(n -> n > 0).mapToInt(Integer::intValue).sum() and Optional.ofNullable(raw).map(String::trim).orElse("Guest").',
    steps: [
      {
        title: 'Build the Stream pipeline',
        explanation: 'Filter positive numbers and sum with <code>mapToInt</code>.',
        code: 'return nums.stream().filter(n -> n > 0).mapToInt(Integer::intValue).sum();',
      },
      {
        title: 'Handle null cleanly with Optional',
        explanation: 'Avoids <code>NullPointerException</code> with declarative fallback.',
        code: 'return Optional.ofNullable(raw).map(String::trim).orElse("Guest");',
      },
    ],
    solution:
      'import java.util.*;\n\npublic class Java8 {\n  public static int sumPositive(List<Integer> nums) {\n    return nums.stream().filter(n -> n > 0).mapToInt(Integer::intValue).sum();\n  }\n  public static String safeName(String raw) {\n    return Optional.ofNullable(raw).map(String::trim).orElse("Guest");\n  }\n}',
    checks: [
      { label: 'uses stream().filter()', patterns: ['.stream().filter('] },
      { label: 'terminates stream with sum()', patterns: ['.sum();'] },
      { label: 'uses Optional.ofNullable and orElse', patterns: ['Optional.ofNullable(', '.orElse('] },
    ],
    expectedOutput: 'Lazy stream reduction & null-safe Optional',
  },
  {
    id: 'java-dsa-stack',
    title: 'DSA: Stacks & Queues with ArrayDeque',
    category: 'Universal DSA',
    fileExt: 'java',
    lede: 'In Java, prefer <code>ArrayDeque</code> over legacy synchronized <code>Stack</code> for O(1) push/pop and queue operations.',
    task: 'Write <code>reverseWithStack(int[] nums)</code> using <code>Deque&lt;Integer&gt; stack = new ArrayDeque&lt;&gt;()</code> to push all elements and pop them into a reversed array.',
    starter:
      'import java.util.*;\n\npublic class StackDemo {\n  public static int[] reverseWithStack(int[] nums) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    // push all, then pop into result\n    return new int[0];\n  }\n}\n',
    hint: 'for (int n : nums) stack.push(n); int[] out = new int[nums.length]; for (int i = 0; i < nums.length; i++) out[i] = stack.pop(); return out;',
    steps: [
      {
        title: 'Push onto ArrayDeque and pop into output',
        explanation: 'LIFO order reverses the sequence in O(n) time.',
        code: 'for (int n : nums) stack.push(n);\nint[] out = new int[nums.length];\nfor (int i = 0; i < nums.length; i++) out[i] = stack.pop();\nreturn out;',
      },
    ],
    solution:
      'import java.util.*;\n\npublic class StackDemo {\n  public static int[] reverseWithStack(int[] nums) {\n    Deque<Integer> stack = new ArrayDeque<>();\n    for (int n : nums) stack.push(n);\n    int[] out = new int[nums.length];\n    for (int i = 0; i < nums.length; i++) out[i] = stack.pop();\n    return out;\n  }\n}',
    checks: [
      { label: 'uses ArrayDeque', patterns: ['newArrayDeque<>()'] },
      { label: 'pushes items onto stack', patterns: ['stack.push('] },
      { label: 'pops items in LIFO order', patterns: ['stack.pop()'] },
    ],
    expectedOutput: 'O(n) LIFO stack reversal via ArrayDeque',
  },
  {
    id: 'java-dsa-bsearch',
    title: 'DSA: Binary Search & Recursion',
    category: 'Universal DSA',
    fileExt: 'java',
    lede: 'Recursive binary search divides a sorted range in half each call, giving O(log n) runtime.',
    task: 'Write recursive <code>search(int[] a, int target, int lo, int hi)</code> returning <code>-1</code> when <code>lo > hi</code>, else checking <code>mid = lo + (hi - lo) / 2</code>.',
    starter:
      'public class Search {\n  public static int search(int[] a, int target, int lo, int hi) {\n    // base case + recursive halves\n    return -1;\n  }\n}\n',
    hint: 'if (lo > hi) return -1; int mid = lo + (hi - lo) / 2; if (a[mid] == target) return mid; return a[mid] < target ? search(a, target, mid + 1, hi) : search(a, target, lo, mid - 1);',
    steps: [
      {
        title: 'Handle base case and recurse',
        explanation: 'Recurse left or right depending on <code>a[mid]</code>.',
        code: 'if (lo > hi) return -1;\nint mid = lo + (hi - lo) / 2;\nif (a[mid] == target) return mid;\nreturn a[mid] < target ? search(a, target, mid + 1, hi) : search(a, target, lo, mid - 1);',
      },
    ],
    solution:
      'public class Search {\n  public static int search(int[] a, int target, int lo, int hi) {\n    if (lo > hi) return -1;\n    int mid = lo + (hi - lo) / 2;\n    if (a[mid] == target) return mid;\n    return a[mid] < target\n      ? search(a, target, mid + 1, hi)\n      : search(a, target, lo, mid - 1);\n  }\n}',
    checks: [
      { label: 'checks base case lo > hi', patterns: ['if(lo>hi)return-1;'] },
      { label: 'computes midpoint', patterns: ['mid=lo+(hi-lo)/2', 'mid=(lo+hi)/2'] },
      { label: 'recurses on search(...)', patterns: ['search(a,target,mid+1,hi)'] },
    ],
    expectedOutput: 'O(log n) recursive binary search',
  },
];

/* =========================================================================
   PYTHON — 10 LESSONS (UNIVERSAL CORE + ALL 4 PYTHON INTERVIEW CHECKLISTS)
   ========================================================================= */
const PY_LESSONS: Lesson[] = [
  {
    id: 'py-mutability',
    title: 'Control Flow, Scope & Mutability',
    category: 'Data Types & Mutability',
    fileExt: 'py',
    lede: 'Lists, dicts, and sets are mutable; tuples, strings, and ints are immutable (hashable). Never use a mutable list <code>[]</code> as a default argument.',
    task: 'Write <code>add_tag(tag, bucket=None)</code> that safely initializes a new list when <code>bucket is None</code>, appends <code>tag</code>, and returns it.',
    starter: 'def add_tag(tag, bucket=None):\n    # safely avoid mutable default argument bug\n    pass\n',
    hint: 'if bucket is None: bucket = [] then bucket.append(tag) and return bucket.',
    steps: [
      {
        title: 'Check `is None` for mutable defaults',
        explanation: 'Default values evaluate once at function definition; checking <code>is None</code> allocates a fresh list per call.',
        code: 'if bucket is None:\n    bucket = []\nbucket.append(tag)\nreturn bucket',
      },
    ],
    solution:
      'def add_tag(tag, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(tag)\n    return bucket',
    checks: [
      { label: 'defaults bucket to None', patterns: ['bucket=None'] },
      { label: 'checks bucket is None', patterns: ['ifbucketisNone:'] },
      { label: 'appends tag and returns bucket', patterns: ['bucket.append(tag)', 'returnbucket'] },
    ],
    expectedOutput: 'Fresh list created safely on each call',
  },
  {
    id: 'py-comp',
    title: 'List & Dict Comprehensions',
    category: 'Data Types & Mutability',
    fileExt: 'py',
    lede: 'Comprehensions express filtering and mapping cleanly in a single fast C-level loop.',
    task: 'Write <code>even_squares(nums)</code> returning a list comprehension of squares for even numbers, AND <code>word_lengths(words)</code> returning a dict comprehension mapping each non-empty word to <code>len(w)</code>.',
    starter:
      'def even_squares(nums):\n    # return list comprehension\n    pass\n\ndef word_lengths(words):\n    # return dict comprehension\n    pass\n',
    hint: 'return [n * n for n in nums if n % 2 == 0] and return {w: len(w) for w in words if w}.',
    steps: [
      {
        title: 'List comprehension with filter',
        explanation: 'Square <code>n</code> only when <code>n % 2 == 0</code>.',
        code: 'return [n * n for n in nums if n % 2 == 0]',
      },
      {
        title: 'Dict comprehension',
        explanation: 'Map each truthy word to its length.',
        code: 'return {w: len(w) for w in words if w}',
      },
    ],
    solution:
      'def even_squares(nums):\n    return [n * n for n in nums if n % 2 == 0]\n\ndef word_lengths(words):\n    return {w: len(w) for w in words if w}',
    checks: [
      { label: 'uses list comprehension with if filter', patterns: ['forninnumsifn%2==0]'] },
      { label: 'uses dict comprehension with len(w)', patterns: ['{w:len(w)forwinwords'] },
    ],
    expectedOutput: '[4, 16] and {"grid": 4, "work": 4}',
  },
  {
    id: 'py-decorators',
    title: '*args, **kwargs & Decorators',
    category: 'Functions & Internals',
    fileExt: 'py',
    lede: '<code>*args</code> packs positional arguments into a tuple and <code>**kwargs</code> packs keyword arguments into a dict. Decorators wrap functions transparently using <code>@wraps(fn)</code>.',
    task: 'Write a decorator <code>trace(fn)</code> using <code>@wraps(fn)</code> and a <code>wrapper(*args, **kwargs)</code> that forwards all arguments to <code>fn</code> and returns its result.',
    starter:
      'from functools import wraps\n\ndef trace(fn):\n    # decorate wrapper with @wraps(fn) and accept *args, **kwargs\n    pass\n',
    hint: 'Define @wraps(fn) def wrapper(*args, **kwargs): return fn(*args, **kwargs) and return wrapper.',
    steps: [
      {
        title: 'Preserve metadata with @wraps(fn)',
        explanation: 'Keeps the wrapped function’s <code>__name__</code> and docstring intact.',
        code: '@wraps(fn)\ndef wrapper(*args, **kwargs):\n    return fn(*args, **kwargs)\nreturn wrapper',
      },
    ],
    solution:
      'from functools import wraps\n\ndef trace(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper',
    checks: [
      { label: 'applies @wraps(fn)', patterns: ['@wraps(fn)'] },
      { label: 'accepts *args and **kwargs', patterns: ['(*args,**kwargs)'] },
      { label: 'forwards call and returns wrapper', patterns: ['returnfn(*args,**kwargs)', 'returnwrapper'] },
    ],
    expectedOutput: 'Metadata-preserving higher-order decorator',
  },
  {
    id: 'py-gen',
    title: 'Generators (yield) & Iterators',
    category: 'Functions & Internals',
    fileExt: 'py',
    lede: 'Unlike <code>return</code>, <code>yield</code> suspends a generator’s frame and streams items lazily in O(1) memory.',
    task: 'Write a generator <code>evens(limit)</code> that loops <code>n</code> from <code>0</code> up to <code>limit</code> and uses <code>yield</code> to emit even numbers lazily.',
    starter: 'def evens(limit):\n    # yield even numbers from 0 to limit\n    pass\n',
    hint: 'for n in range(0, limit + 1, 2): yield n',
    steps: [
      {
        title: 'Stream values with yield',
        explanation: 'Steps by 2 and pauses after each yielded value.',
        code: 'for n in range(0, limit + 1, 2):\n    yield n',
      },
    ],
    solution: 'def evens(limit):\n    for n in range(0, limit + 1, 2):\n        yield n',
    checks: [
      { label: 'defines evens(limit)', patterns: ['defevens(limit):'] },
      { label: 'iterates with range', patterns: ['range('] },
      { label: 'streams values with yield', patterns: ['yieldn'] },
    ],
    expectedOutput: '0, 2, 4, ... streamed in O(1) memory',
  },
  {
    id: 'py-memory-gil',
    title: 'Memory, GC & GIL (multiprocessing)',
    category: 'Memory & Concurrency',
    fileExt: 'py',
    lede: 'CPython frees objects via reference counting + cyclic GC, while the GIL limits CPU-bound threads to one core. Use <code>ProcessPoolExecutor</code> (multiprocessing) for parallel CPU work.',
    task: 'Write <code>parallel_squares(nums)</code> using <code>ProcessPoolExecutor</code> with a <code>with</code> context manager to map <code>square</code> across processes, and call <code>gc.collect()</code> when cleaning cyclic objects.',
    starter:
      'import gc\nfrom concurrent.futures import ProcessPoolExecutor\n\ndef square(x):\n    return x * x\n\ndef parallel_squares(nums):\n    # bypass GIL with ProcessPoolExecutor\n    pass\n',
    hint: 'with ProcessPoolExecutor() as pool: result = list(pool.map(square, nums)); gc.collect(); return result',
    steps: [
      {
        title: 'Use ProcessPoolExecutor for CPU-bound work',
        explanation: 'Each worker process gets its own Python interpreter and GIL.',
        code: 'with ProcessPoolExecutor() as pool:\n    result = list(pool.map(square, nums))\ngc.collect()\nreturn result',
      },
    ],
    solution:
      'import gc\nfrom concurrent.futures import ProcessPoolExecutor\n\ndef square(x):\n    return x * x\n\ndef parallel_squares(nums):\n    with ProcessPoolExecutor() as pool:\n        result = list(pool.map(square, nums))\n    gc.collect()\n    return result',
    checks: [
      { label: 'opens ProcessPoolExecutor with context manager', patterns: ['withProcessPoolExecutor()as'] },
      { label: 'maps work across processes', patterns: ['.map(square,nums)'] },
      { label: 'invokes cyclic gc.collect()', patterns: ['gc.collect()'] },
    ],
    expectedOutput: 'True multi-core CPU parallelism bypassing the GIL',
  },
  {
    id: 'py-oop-dunder',
    title: 'OOP: __init__, __new__ & Dunder Methods',
    category: 'OOP in Python',
    fileExt: 'py',
    lede: '<code>__new__</code> creates the instance (used for singletons/immutable subclasses), <code>__init__</code> initializes fields, and dunder methods like <code>__repr__</code> and <code>__eq__</code> integrate with Python syntax.',
    task: 'Write <code>class Point</code> implementing <code>__init__(self, x, y)</code>, <code>__repr__(self)</code>, and <code>__eq__(self, other)</code>.',
    starter: 'class Point:\n    # implement __init__, __repr__, and __eq__\n    pass\n',
    hint: 'Store self.x = x; self.y = y, return f"Point({self.x}, {self.y})" from __repr__, and compare (self.x, self.y) == (other.x, other.y) in __eq__.',
    steps: [
      {
        title: 'Implement __init__, __repr__, and __eq__',
        explanation: 'Enables readable printing and value-based equality comparisons.',
        code: 'def __init__(self, x, y):\n    self.x = x\n    self.y = y\ndef __repr__(self):\n    return f"Point({self.x}, {self.y})"\ndef __eq__(self, other):\n    return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)',
      },
    ],
    solution:
      'class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n    def __repr__(self):\n        return f"Point({self.x}, {self.y})"\n    def __eq__(self, other):\n        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)',
    checks: [
      { label: 'implements __init__', patterns: ['def__init__(self,x,y):'] },
      { label: 'implements __repr__', patterns: ['def__repr__(self):'] },
      { label: 'implements __eq__', patterns: ['def__eq__(self,other):'] },
    ],
    expectedOutput: 'Point(1, 2) == Point(1, 2) -> True',
  },
  {
    id: 'py-methods-mro',
    title: '@staticmethod, @classmethod & MRO',
    category: 'OOP in Python',
    fileExt: 'py',
    lede: '<code>@classmethod</code> receives <code>cls</code> for subclass-safe alternate constructors; <code>@staticmethod</code> needs neither <code>self</code> nor <code>cls</code>; <code>__mro__</code> exposes C3 Method Resolution Order.',
    task: 'Add a <code>@classmethod def from_csv(cls, row)</code> and a <code>@staticmethod def is_valid(name)</code> to <code>class User</code>, and inspect <code>User.__mro__</code>.',
    starter:
      'class User:\n    def __init__(self, name):\n        self.name = name\n    # add @classmethod from_csv and @staticmethod is_valid\n',
    hint: '@classmethod def from_csv(cls, row): return cls(row.split(",")[0].strip()) and @staticmethod def is_valid(name): return bool(name.strip()).',
    steps: [
      {
        title: 'Define @classmethod and @staticmethod',
        explanation: 'Returning <code>cls(...)</code> ensures subclasses get instances of their own type.',
        code: '@classmethod\ndef from_csv(cls, row):\n    return cls(row.split(",")[0].strip())\n\n@staticmethod\ndef is_valid(name):\n    return bool(name.strip())',
      },
    ],
    solution:
      'class User:\n    def __init__(self, name):\n        self.name = name\n    @classmethod\n    def from_csv(cls, row):\n        return cls(row.split(",")[0].strip())\n    @staticmethod\n    def is_valid(name):\n        return bool(name.strip())\n\norder = User.__mro__',
    checks: [
      { label: 'defines @classmethod receiving cls', patterns: ['@classmethod', 'deffrom_csv(cls,'] },
      { label: 'defines @staticmethod', patterns: ['@staticmethod', 'defis_valid('] },
      { label: 'inspects __mro__', patterns: ['.__mro__'] },
    ],
    expectedOutput: 'Alternate constructor via cls + deterministic MRO',
  },
  {
    id: 'py-dsa-hash',
    title: 'DSA: Two-Sum with Hash Map (dict)',
    category: 'Universal DSA',
    fileExt: 'py',
    lede: 'Python’s <code>dict</code> gives average O(1) lookup, solving Two-Sum in one O(n) pass.',
    task: 'Write <code>two_sum(nums, target)</code> using a <code>seen = {}</code> dict and <code>enumerate(nums)</code> to return the pair of matching indices.',
    starter: 'def two_sum(nums, target):\n    seen = {}\n    # single-pass hash map lookup\n    return []\n',
    hint: 'for i, n in enumerate(nums): need = target - n; if need in seen: return [seen[need], i]; seen[n] = i',
    steps: [
      {
        title: 'Check complement in dict before storing',
        explanation: '<code>need in seen</code> runs in average O(1) time.',
        code: 'for i, n in enumerate(nums):\n    need = target - n\n    if need in seen:\n        return [seen[need], i]\n    seen[n] = i',
      },
    ],
    solution:
      'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        need = target - n\n        if need in seen:\n            return [seen[need], i]\n        seen[n] = i\n    return []',
    checks: [
      { label: 'iterates with enumerate(nums)', patterns: ['enumerate(nums)'] },
      { label: 'computes complement target - n', patterns: ['target-n'] },
      { label: 'checks dict membership in O(1)', patterns: ['inseen:'] },
    ],
    expectedOutput: 'O(n) time, O(n) space',
  },
  {
    id: 'py-dsa-stack',
    title: 'DSA: Queues (deque) & Heaps (heapq)',
    category: 'Universal DSA',
    fileExt: 'py',
    lede: '<code>collections.deque</code> supports O(1) <code>popleft()</code> for BFS queues, and <code>heapq</code> maintains a min-heap in O(log n) for top-K problems.',
    task: 'Write <code>top_k(nums, k)</code> using <code>heapq.nlargest(k, nums)</code> and a <code>deque</code> helper popping from the left via <code>popleft()</code>.',
    starter:
      'from collections import deque\nimport heapq\n\ndef top_k(nums, k):\n    # return k largest values using heapq\n    pass\n\ndef next_job(queue):\n    # pop FIFO job from deque in O(1)\n    pass\n',
    hint: 'return heapq.nlargest(k, nums) and return queue.popleft() if queue else None.',
    steps: [
      {
        title: 'Use heapq and deque',
        explanation: '<code>popleft()</code> avoids the O(n) shift of <code>list.pop(0)</code>.',
        code: 'def top_k(nums, k):\n    return heapq.nlargest(k, nums)\n\ndef next_job(queue: deque):\n    return queue.popleft() if queue else None',
      },
    ],
    solution:
      'from collections import deque\nimport heapq\n\ndef top_k(nums, k):\n    return heapq.nlargest(k, nums)\n\ndef next_job(queue):\n    return queue.popleft() if queue else None',
    checks: [
      { label: 'uses heapq.nlargest or heappush', patterns: ['heapq.nlargest(', 'heapq.heappush('] },
      { label: 'uses O(1) deque.popleft()', patterns: ['.popleft()'] },
    ],
    expectedOutput: 'O(n log k) top-K & O(1) FIFO queue pop',
  },
  {
    id: 'py-dsa-tree',
    title: 'DSA: Graph BFS & Memoized Recursion',
    category: 'Universal DSA',
    fileExt: 'py',
    lede: 'Memoization (<code>@lru_cache</code>) turns exponential recursion into O(n), and BFS uses a <code>deque</code> plus a <code>visited</code> set to traverse graphs level by level.',
    task: 'Write memoized <code>fib(n)</code> decorated with <code>@lru_cache(maxsize=None)</code> AND <code>bfs(graph, start)</code> using a <code>visited = {start}</code> set and <code>deque([start])</code>.',
    starter:
      'from collections import deque\nfrom functools import lru_cache\n\n# 1. Memoized fib(n)\n\n# 2. Level-order bfs(graph, start)\n',
    hint: 'Decorate fib(n) with @lru_cache(maxsize=None). In bfs, popleft() from deque and enqueue unvisited neighbors.',
    steps: [
      {
        title: 'Memoize recursive Fibonacci',
        explanation: 'Caches overlapping subproblems in O(n) time.',
        code: '@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)',
      },
      {
        title: 'Traverse graph with BFS',
        explanation: 'Track visited nodes in a <code>set</code> so cycles never loop infinitely.',
        code: 'def bfs(graph, start):\n    visited = {start}\n    q = deque([start])\n    order = []\n    while q:\n        node = q.popleft()\n        order.append(node)\n        for nxt in graph.get(node, []):\n            if nxt not in visited:\n                visited.add(nxt)\n                q.append(nxt)\n    return order',
      },
    ],
    solution:
      'from collections import deque\nfrom functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\ndef bfs(graph, start):\n    visited = {start}\n    q = deque([start])\n    order = []\n    while q:\n        node = q.popleft()\n        order.append(node)\n        for nxt in graph.get(node, []):\n            if nxt not in visited:\n                visited.add(nxt)\n                q.append(nxt)\n    return order',
    checks: [
      { label: 'uses @lru_cache memoization', patterns: ['@lru_cache'] },
      { label: 'uses deque and popleft() for BFS', patterns: ['deque([start])', '.popleft()'] },
      { label: 'tracks visited set', patterns: ['visited={start}', 'visited.add('] },
    ],
    expectedOutput: 'O(n) memoized recursion & O(V + E) BFS traversal',
  },
];

export const LESSON_BANK: Record<LangId, Lesson[]> = {
  c: C_LESSONS,
  cpp: CPP_LESSONS,
  java: JAVA_LESSONS,
  py: PY_LESSONS,
  js: JS_LESSONS,
};

export function findLessonIndex(lang: LangId, lessonId: string): number {
  const idx = LESSON_BANK[lang].findIndex((l) => l.id === lessonId);
  return idx >= 0 ? idx : 0;
}
