import type {
  ComparisonRow,
  ExperienceLevel,
  JobRole,
  LangId,
  LanguageInterviewChecklist,
  StudyRoadmap,
  UniversalCoreTopic,
} from '../types/gridwork';

export const UNIVERSAL_CORE_CONCEPTS: UniversalCoreTopic[] = [
  {
    id: 'universal-dsa',
    title: 'Data Structures & Algorithms (DSA)',
    summary:
      'Every technical interview tests how you organize data in memory and reason about runtime and space trade-offs.',
    appliesTo: 'All 5 languages',
    practiceByLang: {
      c: 'c-bsearch',
      cpp: 'cpp-dsa-hash',
      java: 'java-dsa-stack',
      py: 'py-dsa-hash',
      js: 'dsa-stack-bsearch',
    },
    subtopics: [
      {
        id: 'u-dsa-arrays-strings',
        name: 'Arrays & Strings',
        detail: 'Contiguous indexing, two-pointer scans, sliding windows, prefix sums, and string immutability vs. in-place mutation.',
      },
      {
        id: 'u-dsa-linked-lists',
        name: 'Linked Lists',
        detail: 'Singly and doubly linked nodes, fast/slow pointer cycle detection, in-place reversal, and O(1) insertion at known nodes.',
      },
      {
        id: 'u-dsa-stacks-queues',
        name: 'Stacks & Queues',
        detail: 'LIFO vs. FIFO invariants, monotonic stacks, deque sliding-window maximums, and BFS level-order queues.',
      },
      {
        id: 'u-dsa-hash',
        name: 'Hash Maps & Sets',
        detail: 'Average O(1) lookup, hashing & collision handling (chaining vs. open addressing), and frequency counting patterns.',
      },
      {
        id: 'u-dsa-trees-graphs',
        name: 'Trees & Graphs',
        detail: 'Binary trees, BSTs, heaps, DFS/BFS traversals, topological sort, cycle detection, and shortest paths (Dijkstra).',
      },
      {
        id: 'u-dsa-sort-search-rec',
        name: 'Sorting, Searching, Recursion & Big-O',
        detail: 'Binary search on sorted arrays/answers, merge & quick sort, recursion call-stack depth, memoization, and Big-O time/space complexity.',
      },
    ],
    interviewTip: 'Always state time and space Big-O before coding, and verify edge cases (empty input, single item, duplicates, integer overflow).',
  },
  {
    id: 'universal-control-flow',
    title: 'Control Flow & Functions',
    summary:
      'Foundational execution semantics—how values enter functions, how state mutates, and where identifiers remain visible.',
    appliesTo: 'All 5 languages',
    practiceByLang: {
      c: 'c-io',
      cpp: 'cpp-ref',
      java: 'java-basics',
      py: 'py-mutability',
      js: 'fn',
    },
    subtopics: [
      {
        id: 'u-cf-conditionals-loops',
        name: 'Conditionals & Loops',
        detail: 'Short-circuit boolean evaluation, branch ordering, loop invariants, off-by-one boundaries, and early returns.',
      },
      {
        id: 'u-cf-pass-value-ref',
        name: 'Pass-by-Value vs. Pass-by-Reference',
        detail: 'Value copies (C primitives, Java references copied by value) vs. true aliases (C++ T&), pointers (C T*), and mutable object references (Python/JS).',
      },
      {
        id: 'u-cf-scope-rules',
        name: 'Scope Rules & Lifetimes',
        detail: 'Block vs. function vs. lexical scope, shadowing, static/module lifetime, and stack frame teardown when a function returns.',
      },
    ],
    interviewTip: 'Be ready to trace whether mutating a parameter inside a helper function affects the caller’s variable in your chosen language.',
  },
  {
    id: 'universal-oop',
    title: 'Object-Oriented Programming (OOP)',
    summary:
      'Structuring modular software with clear contracts, safe state boundaries, and extensible type hierarchies.',
    appliesTo: 'C++, Java, Python & JavaScript',
    practiceByLang: {
      c: 'c-struct',
      cpp: 'cpp-oop',
      java: 'java-oop',
      py: 'py-oop-dunder',
      js: 'proto-copy',
    },
    subtopics: [
      {
        id: 'u-oop-encapsulation',
        name: 'Encapsulation',
        detail: 'Bundling data with the methods that protect its invariants, hiding internal representation behind access modifiers or closures.',
      },
      {
        id: 'u-oop-abstraction',
        name: 'Abstraction',
        detail: 'Exposing what an interface guarantees while hiding implementation details (abstract classes, interfaces, protocols).',
      },
      {
        id: 'u-oop-inheritance',
        name: 'Inheritance vs. Composition',
        detail: 'Reusing behavior through base/derived types while preferring composition when “has-a” fits better than “is-a”.',
      },
      {
        id: 'u-oop-polymorphism',
        name: 'Polymorphism',
        detail: 'Compile-time overloading/templates vs. runtime dynamic dispatch (virtual methods, interfaces, duck typing, prototype chains).',
      },
    ],
    interviewTip: 'Interviewers love follow-ups on “when does inheritance hurt?”—mention tight coupling, fragile base classes, and composition as the alternative.',
  },
];

export const LANGUAGE_CHECKLISTS: Record<LangId, LanguageInterviewChecklist> = {
  c: {
    lang: 'c',
    name: 'C',
    focus: 'Systems & Memory Fundamentals',
    overview: 'Interviewers use C to test your understanding of how hardware and memory work under the hood.',
    categories: [
      {
        id: 'c-pointers-memory',
        title: 'Pointers & Memory',
        summary: 'Direct address manipulation and dynamic heap allocation.',
        practiceLessonId: 'c-swap',
        items: [
          {
            id: 'c-ptr-arith',
            label: 'Pointer arithmetic',
            detail: 'Adding 1 to an int* advances by sizeof(int) bytes (typically 4), not 1 byte. Array indexing a[i] is equivalent to *(a + i).',
            code: 'int a[3] = {10, 20, 30};\nint *p = a;\n*(p + 1); // 20 (steps by sizeof(int))',
          },
          {
            id: 'c-ptr-types',
            label: 'Null, dangling, and void pointers',
            detail: 'NULL marks an uninitialized/empty pointer; a dangling pointer references freed or out-of-scope memory; void* is a generic pointer that must be cast before dereferencing.',
            code: 'int *p = malloc(sizeof(int));\nfree(p);\np = NULL; // prevents dangling pointer',
          },
          {
            id: 'c-heap-alloc',
            label: 'malloc, calloc, realloc, and free',
            detail: 'malloc allocates uninitialized bytes; calloc zero-initializes count * size; realloc resizes an existing block; free releases memory back to the allocator.',
            code: 'int *buf = calloc(4, sizeof(int));\nbuf = realloc(buf, 8 * sizeof(int));\nfree(buf);',
          },
        ],
      },
      {
        id: 'c-memory-layout',
        title: 'Memory Layout',
        summary: 'How a compiled C process divides its virtual address space.',
        practiceLessonId: 'c-layout',
        items: [
          {
            id: 'c-stack-heap',
            label: 'Stack vs. Heap',
            detail: 'Stack holds local variables and call frames (fast, LIFO, fixed size). Heap supports manual dynamic allocations that outlive a function scope.',
          },
          {
            id: 'c-segments',
            label: 'Data segment & Code (Text) segment',
            detail: 'Initialized globals/statics live in Data; zero-initialized globals live in BSS; compiled machine instructions live in the read-only Code/Text segment.',
          },
        ],
      },
      {
        id: 'c-keywords-preproc',
        title: 'Keywords & Preprocessor',
        summary: 'Storage duration, compiler guarantees, and macro expansion.',
        practiceLessonId: 'c-keywords',
        items: [
          {
            id: 'c-storage-qual',
            label: 'static, const, volatile, and extern',
            detail: 'static limits linkage to a file or preserves a local across calls; const forbids mutation; volatile prevents compiler caching (hardware registers/ISRs); extern declares a symbol defined in another translation unit.',
            code: 'static int calls = 0;        // persists across calls\nvolatile uint32_t *reg;      // never cache in register',
          },
          {
            id: 'c-macros-inline',
            label: '#define macros vs. inline functions',
            detail: 'Macros perform raw text substitution before compilation (no type checking, risk of double evaluation). Inline functions are type-safe and respect scope.',
            code: '#define SQ(x) ((x) * (x)) // SQ(i++) evaluates i++ twice!\nstatic inline int sq(int x) { return x * x; }',
          },
        ],
      },
      {
        id: 'c-user-types',
        title: 'User-Defined Types',
        summary: 'Custom layouts, memory alignment, and named constants.',
        practiceLessonId: 'c-struct',
        items: [
          {
            id: 'c-struct-union',
            label: 'struct vs. union (memory padding & alignment)',
            detail: 'A struct gives each member its own offset (total size ≥ sum of fields plus alignment padding). A union overlays all members at the same address (size = largest member, aligned).',
            code: 'struct S { char c; int x; }; // typically 8 bytes (3 padding)\nunion U  { char c; int x; }; // 4 bytes (shared memory)',
          },
          {
            id: 'c-enum',
            label: 'enum',
            detail: 'Assigns readable integer constants (starting at 0 by default) for state machines, flags, and switch statements.',
          },
        ],
      },
    ],
  },
  cpp: {
    lang: 'cpp',
    name: 'C++',
    focus: 'Performance & STL',
    overview: 'C++ interviews combine C-level memory control with high-level zero-overhead abstractions.',
    categories: [
      {
        id: 'cpp-oop-internals',
        title: 'OOP Internals',
        summary: 'How dynamic dispatch works at the ABI and memory level.',
        practiceLessonId: 'cpp-virtual',
        items: [
          {
            id: 'cpp-virtual-vtable',
            label: 'Virtual functions, vtable & vptr',
            detail: 'Each polymorphic class has a vtable of function pointers; each instance stores a hidden vptr so base-pointer calls dispatch to the derived override at runtime.',
          },
          {
            id: 'cpp-pure-virtual',
            label: 'Pure virtual functions (abstract classes)',
            detail: 'Declaring virtual void draw() = 0; makes a class abstract—it cannot be instantiated directly and enforces an interface contract on subclasses.',
          },
          {
            id: 'cpp-virtual-dtor',
            label: 'Virtual destructors',
            detail: 'Deleting a derived object through a Base* requires a virtual ~Base(); otherwise the derived destructor never runs (undefined behavior & leaks).',
            code: 'struct Base {\n  virtual ~Base() = default;\n  virtual void run() = 0;\n};',
          },
        ],
      },
      {
        id: 'cpp-modern-memory',
        title: 'Modern C++ Memory',
        summary: 'Deterministic ownership without manual delete calls.',
        practiceLessonId: 'cpp-smart',
        items: [
          {
            id: 'cpp-smart-ptrs',
            label: 'Smart pointers (unique_ptr, shared_ptr, weak_ptr)',
            detail: 'unique_ptr enforces single zero-overhead ownership; shared_ptr uses atomic reference counting; weak_ptr observes a shared_ptr without keeping it alive (breaks reference cycles).',
            code: 'auto u = std::make_unique<int>(5);\nauto s = std::make_shared<Node>();\nstd::weak_ptr<Node> w = s;',
          },
          {
            id: 'cpp-raii',
            label: 'RAII (Resource Acquisition Is Initialization)',
            detail: 'Acquire resources (memory, locks, file handles) in constructors and release them in destructors so stack unwinding guarantees cleanup even when exceptions are thrown.',
          },
          {
            id: 'cpp-move-semantics',
            label: 'Move semantics (std::move, lvalues vs. rvalues)',
            detail: 'lvalues have persistent identity/address; rvalues are temporaries. std::move casts an lvalue to an rvalue reference (T&&) so move constructors steal internal buffers in O(1) instead of deep-copying.',
          },
        ],
      },
      {
        id: 'cpp-stl',
        title: 'Standard Template Library (STL)',
        summary: 'Container internals, complexities, and iterator invalidation.',
        practiceLessonId: 'cpp-stl-seq',
        items: [
          {
            id: 'cpp-vector-set-pq',
            label: 'vector, set & priority_queue',
            detail: 'vector is contiguous (amortized O(1) push_back, cache-friendly); set is a balanced red-black tree (sorted, O(log n)); priority_queue is a binary heap (O(1) top, O(log n) push/pop).',
          },
          {
            id: 'cpp-map-unordered',
            label: 'map vs. unordered_map & iterators',
            detail: 'map keeps keys sorted in O(log n); unordered_map hashes keys for average O(1) lookup (O(n) worst case). Know when operations invalidate iterators (e.g., vector reallocation).',
          },
        ],
      },
      {
        id: 'cpp-templates',
        title: 'Templates & Overloading',
        summary: 'Compile-time polymorphism vs. runtime polymorphism.',
        practiceLessonId: 'cpp-templates',
        items: [
          {
            id: 'cpp-overload-override',
            label: 'Function/operator overloading vs. overriding',
            detail: 'Overloading shares a name with different parameter signatures (compile-time). Overriding replaces a base virtual method with the same signature (runtime; always mark override).',
          },
          {
            id: 'cpp-generic-templates',
            label: 'Generic templates',
            detail: 'Templates instantiate type-specific code at compile time with zero runtime dispatch cost, enabling generic containers and algorithms.',
            code: 'template <typename T>\nT clampMax(T a, T b) { return a > b ? a : b; }',
          },
        ],
      },
    ],
  },
  java: {
    lang: 'java',
    name: 'Java',
    focus: 'Enterprise, JVM & Concurrency',
    overview: 'Java interviews focus heavily on JVM architecture, strict OOP contracts, collections internals, and multithreading.',
    categories: [
      {
        id: 'java-jvm',
        title: 'JVM Architecture',
        summary: 'How bytecode loads, executes, and reclaims memory.',
        practiceLessonId: 'java-jvm',
        items: [
          {
            id: 'java-jdk-jre-jvm',
            label: 'JDK vs. JRE vs. JVM & Classloaders',
            detail: 'JVM executes bytecode; JRE = JVM + standard libraries; JDK = JRE + compiler/dev tools. Classloaders load .class files dynamically via parent delegation (Bootstrap -> Platform -> Application).',
          },
          {
            id: 'java-heap-stack-gc',
            label: 'Heap vs. Stack & Garbage Collection (GC) algorithms',
            detail: 'Objects live on the shared Heap (Young/Eden, Survivor, Old generations); each thread has its own Stack for frames & primitives. Know generational GC (G1, ZGC, mark-and-sweep/compact).',
          },
        ],
      },
      {
        id: 'java-oop-types',
        title: 'Core OOP & Types',
        summary: 'Type contracts, immutability, and lifecycle keywords.',
        practiceLessonId: 'java-oop',
        items: [
          {
            id: 'java-interface-abstract',
            label: 'Interfaces vs. Abstract classes',
            detail: 'A class can implement multiple interfaces (contracts, default/static methods) but extend only one abstract class (shared instance fields and constructors).',
          },
          {
            id: 'java-final-finally-finalize',
            label: 'final, finally, and finalize',
            detail: 'final prevents variable reassignment, method overriding, or class subclassing; finally always runs after try/catch; finalize() is a deprecated GC hook replaced by try-with-resources.',
          },
          {
            id: 'java-string-equals',
            label: 'String Pool (immutability) & equals() / hashCode() contract',
            detail: 'Strings are immutable and interned in the String Pool for safety and hashing. Equal objects (a.equals(b) == true) MUST produce the same hashCode(), or HashMap/HashSet breaks.',
          },
        ],
      },
      {
        id: 'java-collections',
        title: 'Collections Framework',
        summary: 'Internal mechanics of everyday Java data structures.',
        practiceLessonId: 'java-hashmap',
        items: [
          {
            id: 'java-hashmap-internal',
            label: 'Internal working of HashMap & HashSet',
            detail: 'HashMap hashes keys to bucket indices; collisions chain into linked lists and treeify into balanced red-black trees when a bucket exceeds 8 nodes (since Java 8). HashSet wraps a HashMap.',
          },
          {
            id: 'java-list-concurrent',
            label: 'ArrayList vs. LinkedList & ConcurrentHashMap',
            detail: 'ArrayList backs data with a resizable array (O(1) random access). LinkedList is doubly linked. ConcurrentHashMap enables thread-safe concurrent reads and fine-grained bucket locking/CAS without locking the whole map.',
          },
        ],
      },
      {
        id: 'java-concurrency',
        title: 'Multithreading & Java 8+',
        summary: 'Thread safety, deadlock prevention, and functional pipelines.',
        practiceLessonId: 'java-threads',
        items: [
          {
            id: 'java-threads-sync',
            label: 'Thread vs. Runnable, synchronized, volatile & Deadlocks',
            detail: 'Prefer implementing Runnable/Callable with ExecutorService over extending Thread. synchronized ensures mutual exclusion + visibility; volatile ensures visibility only. Prevent deadlocks via consistent lock ordering.',
          },
          {
            id: 'java-8-plus',
            label: 'Lambda expressions, Streams API & Optional',
            detail: 'Lambdas implement functional interfaces; Streams offer lazy filter/map/reduce pipelines; Optional<T> explicitly models absent return values instead of null.',
            code: 'Optional.ofNullable(user)\n  .map(User::name)\n  .orElse("Guest");',
          },
        ],
      },
    ],
  },
  py: {
    lang: 'py',
    name: 'Python',
    focus: 'Data Structures & Pythonic Internals',
    overview: 'Python interviews emphasize clean idiomatic syntax, built-in data structures, and CPython interpreter behavior.',
    categories: [
      {
        id: 'py-mutability',
        title: 'Data Types & Mutability',
        summary: 'Object identity, hashing eligibility, and expressive comprehensions.',
        practiceLessonId: 'py-mutability',
        items: [
          {
            id: 'py-mut-immut',
            label: 'Mutable (list, dict, set) vs. Immutable (tuple, str, int)',
            detail: 'Immutable objects can be dict keys/set members (hashable) and cannot be altered in place. Avoid mutable default arguments (def f(xs=[])) because defaults are evaluated once at definition.',
          },
          {
            id: 'py-comprehensions',
            label: 'List & dict comprehensions',
            detail: 'Concise, faster C-loop expressions for transforming and filtering iterables; switch to generator expressions (x for x in ...) for large lazy streams.',
            code: 'index = {w: len(w) for w in words if w}',
          },
        ],
      },
      {
        id: 'py-functions-internals',
        title: 'Functions & Internals',
        summary: 'Higher-order wrappers and lazy evaluation.',
        practiceLessonId: 'py-decorators',
        items: [
          {
            id: 'py-args-kwargs-dec',
            label: '*args, **kwargs & decorators',
            detail: '*args packs extra positional args into a tuple; **kwargs packs keyword args into a dict. Decorators wrap a function to add cross-cutting behavior (logging, caching, auth); use @functools.wraps.',
          },
          {
            id: 'py-generators-iter',
            label: 'Generators (yield vs. return) & iterators',
            detail: 'Iterators implement __iter__ and __next__. Generators use yield to pause execution and stream items on demand with O(1) memory instead of building a full list.',
          },
        ],
      },
      {
        id: 'py-memory-concurrency',
        title: 'Memory & Concurrency',
        summary: 'CPython object lifetime and parallel execution models.',
        practiceLessonId: 'py-memory-gil',
        items: [
          {
            id: 'py-refcount-gc',
            label: 'Reference counting & Garbage Collection',
            detail: 'CPython immediately frees objects when their reference count hits zero, and runs a generational cyclic garbage collector to reclaim reference cycles.',
          },
          {
            id: 'py-gil',
            label: 'Global Interpreter Lock (GIL): Multithreading vs. Multiprocessing',
            detail: 'The GIL allows only one thread to execute Python bytecode at a time in CPython. Use threading/asyncio for I/O-bound tasks and multiprocessing (separate processes) for CPU-bound parallelism.',
          },
        ],
      },
      {
        id: 'py-oop',
        title: 'OOP in Python',
        summary: 'Object construction lifecycle, special methods, and multiple inheritance.',
        practiceLessonId: 'py-oop-dunder',
        items: [
          {
            id: 'py-init-new-dunder',
            label: '__init__, __new__ & Dunder/Magic methods',
            detail: '__new__ creates and returns the raw instance (useful for singletons/immutable subclasses); __init__ initializes it. Dunder methods (__repr__, __eq__, __len__, __enter__) power built-in syntax.',
          },
          {
            id: 'py-methods-mro',
            label: '@staticmethod vs. @classmethod & MRO',
            detail: '@classmethod receives cls (great for alternate constructors); @staticmethod receives neither self nor cls. Method Resolution Order (MRO) uses C3 linearization (Class.__mro__) to resolve multiple inheritance deterministically.',
          },
        ],
      },
    ],
  },
  js: {
    lang: 'js',
    name: 'JavaScript',
    focus: 'Asynchronous & Web Runtime',
    overview: 'JS interviews test how a single-threaded language handles asynchronous tasks, scope chains, and dynamic types.',
    categories: [
      {
        id: 'js-exec-scope',
        title: 'Execution & Scope',
        summary: 'Creation phase hoisting, lexical environments, and binding rules.',
        practiceLessonId: 'closures-this',
        items: [
          {
            id: 'js-hoist-closure-var',
            label: 'Hoisting, Closures, Lexical Scope & var vs. let vs. const',
            detail: 'var is function-scoped and hoisted as undefined; let/const are block-scoped and stay in the Temporal Dead Zone until initialized. Closures retain access to outer lexical variables after the outer function returns.',
          },
          {
            id: 'js-this-binding',
            label: 'The this keyword (call, apply, bind)',
            detail: 'this is determined by call site (method object, new instance, or explicit call/apply/bind). Arrow functions do not bind their own this—they inherit it lexically.',
            code: 'fn.call(ctx, a, b);\nfn.apply(ctx, [a, b]);\nconst bound = fn.bind(ctx);',
          },
        ],
      },
      {
        id: 'js-async',
        title: 'Asynchronous JS',
        summary: 'Non-blocking concurrency on a single call stack.',
        practiceLessonId: 'async-loop',
        items: [
          {
            id: 'js-event-loop',
            label: 'Event Loop, Call Stack & Callback Queue vs. Microtask Queue',
            detail: 'Synchronous code runs on the Call Stack. Once empty, the Event Loop drains ALL Microtasks (Promise .then/catch, queueMicrotask) before pulling the next Macrotask/Callback (setTimeout, I/O).',
            code: 'setTimeout(() => console.log("macro"), 0);\nPromise.resolve().then(() => console.log("micro"));\n// Output: micro, then macro',
          },
          {
            id: 'js-promises-async',
            label: 'Promises & async/await',
            detail: 'Promises model pending/fulfilled/rejected async states (Promise.all, allSettled, race, any). async/await is syntax over promises that works seamlessly with try/catch.',
          },
        ],
      },
      {
        id: 'js-objects-proto',
        title: 'Objects & Prototypes',
        summary: 'Delegation chains and immutable data transforms.',
        practiceLessonId: 'proto-copy',
        items: [
          {
            id: 'js-prototypes',
            label: 'Prototypal inheritance & shallow vs. deep copy',
            detail: 'Objects delegate missing property lookups along [[Prototype]] (class is syntax over prototypes). Spread/{...obj} is a shallow copy; use structuredClone() for true deep copies.',
          },
          {
            id: 'js-destr-spread',
            label: 'Destructuring & spread/rest operators (...)',
            detail: 'Destructuring unpacks object/array properties cleanly; spread expands iterables/objects; rest collects remaining parameters or properties.',
          },
        ],
      },
      {
        id: 'js-coercion-arrays',
        title: 'Type Coercion & Arrays',
        summary: 'Equality pitfalls and functional array transformations.',
        practiceLessonId: 'coercion-hof',
        items: [
          {
            id: 'js-equality-truthy',
            label: '== vs. === & truthy/falsy values',
            detail: '=== compares without coercion; == coerces types. The 8 falsy values are false, 0, -0, 0n, "", null, undefined, and NaN—everything else (including [] and {}) is truthy.',
          },
          {
            id: 'js-hof-arrays',
            label: 'Higher-order array methods (map, filter, reduce)',
            detail: 'Declarative, non-mutating array transforms: map converts every element, filter selects matching elements, and reduce folds an array into a single value.',
          },
        ],
      },
    ],
  },
};

export const QUICK_REVISION_COMPARISON: ComparisonRow[] = [
  {
    feature: 'Paradigm',
    values: {
      c: 'Procedural',
      cpp: 'Multi-paradigm (OOP)',
      java: 'Pure OOP',
      py: 'Multi-paradigm',
      js: 'Event-driven / Prototype',
    },
    note: 'Determines whether you organize code around structs + functions, class hierarchies, or closures + prototypes.',
  },
  {
    feature: 'Memory',
    values: {
      c: 'Manual (malloc/free)',
      cpp: 'Manual + Smart Pointers',
      java: 'Automatic (JVM GC)',
      py: 'Automatic (Ref Count + GC)',
      js: 'Automatic (V8 GC)',
    },
    note: 'Manual memory gives deterministic latency; garbage collectors trade occasional pause overhead for memory safety.',
  },
  {
    feature: 'Typing',
    values: {
      c: 'Static, Weak',
      cpp: 'Static, Strong',
      java: 'Static, Strong',
      py: 'Dynamic, Strong',
      js: 'Dynamic, Weak',
    },
    note: 'Static catches type mismatches at compile time; strong typing avoids implicit cross-type coercion surprises.',
  },
  {
    feature: 'Execution',
    values: {
      c: 'Compiled (Machine code)',
      cpp: 'Compiled (Machine code)',
      java: 'Compiled + Interpreted (JVM)',
      py: 'Interpreted (Bytecode)',
      js: 'JIT Compiled (Engine)',
    },
    note: 'Ahead-of-time native binaries minimize startup and runtime overhead; JIT engines optimize hot paths dynamically.',
  },
];

export const ROLE_OPTIONS: { id: JobRole; label: string; subtitle: string }[] = [
  { id: 'frontend', label: 'Frontend', subtitle: 'Web UI, browsers & JS runtime' },
  { id: 'backend', label: 'Backend', subtitle: 'APIs, JVM/Python services & concurrency' },
  { id: 'embedded', label: 'Embedded / Systems', subtitle: 'Firmware, OS, memory & C/C++' },
  { id: 'datascience', label: 'Data Science / ML', subtitle: 'Python internals, algorithms & pipelines' },
  { id: 'fullstack', label: 'Full-Stack', subtitle: 'End-to-end JS + Backend + DSA' },
];

export const LEVEL_OPTIONS: { id: ExperienceLevel; label: string; subtitle: string }[] = [
  { id: 'fresher', label: 'Fresher (0–1 yr)', subtitle: 'Fundamentals, DSA & clean syntax' },
  { id: 'experienced', label: 'Experienced (2+ yrs)', subtitle: 'Internals, concurrency & architecture' },
];

export const ROADMAP_TEMPLATES: Record<JobRole, Record<ExperienceLevel, StudyRoadmap>> = {
  frontend: {
    fresher: {
      role: 'frontend',
      level: 'fresher',
      roleLabel: 'Frontend Engineer',
      levelLabel: 'Fresher (0–1 yr)',
      headline: 'JavaScript fundamentals, DOM & core DSA',
      summary: 'Build ironclad mastery of JavaScript execution semantics, async flows, and array/string DSA problems frequently asked in entry-level frontend screens.',
      primaryLanguages: ['js'],
      secondaryLanguages: ['py'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'JS Scope, Types & Array Patterns',
          recommendedLang: 'js',
          focusItems: [
            'var vs. let vs. const, hoisting, and the Temporal Dead Zone',
            '== vs. ===, truthy/falsy values, destructuring, and spread/rest',
            'Practice map, filter, reduce, and frequency-counting objects',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Closures, this & Asynchronous JS',
          recommendedLang: 'js',
          focusItems: [
            'Closures for private state, debounce, and throttle utilities',
            'Event Loop order: Call Stack -> Microtask Queue (Promises) -> Callback Queue',
            'async/await error handling and Promise.all vs. allSettled',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Universal DSA for Frontend Rounds',
          recommendedLang: 'js',
          focusItems: [
            'Arrays, Strings, Hash Maps, Stacks (bracket matching), and Recursion',
            'DOM tree traversal (DFS/BFS) and event delegation',
            'Complete all JavaScript practice lessons and drill JS Interview Q&A',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Event Loop',
          question: 'Predict the console output order of synchronous code, Promise.then(), and setTimeout(..., 0).',
          hint: 'Synchronous stack runs first, then all microtasks (Promises), then macrotasks (setTimeout).',
        },
        {
          topic: 'Closures',
          question: 'Implement a debounce(fn, delay) function from scratch using closures and timers.',
          hint: 'Keep timerId in the outer lexical scope and clearTimeout on every new invocation.',
        },
        {
          topic: 'Prototypes & Copy',
          question: 'Explain why spreading an object with nested fields causes unintended mutation and how to deep-clone safely.',
          hint: 'Spread performs a shallow top-level copy; structuredClone handles nested references.',
        },
      ],
    },
    experienced: {
      role: 'frontend',
      level: 'experienced',
      roleLabel: 'Frontend Engineer',
      levelLabel: 'Experienced (2+ yrs)',
      headline: 'Runtime internals, async orchestration & architecture',
      summary: 'Go beyond syntax into V8 execution details, custom Promise combinators, memory leak prevention, and scalable UI state architecture.',
      primaryLanguages: ['js'],
      secondaryLanguages: ['cpp'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'JS Engine & Runtime Deep Dive',
          recommendedLang: 'js',
          focusItems: [
            'Event loop starvation, microtask batching, and rendering frame budgets',
            'Prototypal inheritance chain, call/apply/bind polyfills, and WeakMap caching',
            'V8 garbage collection, detached DOM leaks, and closure retention',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Concurrency & Polyfill Machine Coding',
          recommendedLang: 'js',
          focusItems: [
            'Implement Promise.all, Promise.any, and concurrency-limited task queues',
            'Deep equality / deep clone handling circular references',
            'Event emitter & pub/sub architecture with clean unsubscribe paths',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Trees, Graphs & Frontend System Design',
          recommendedLang: 'js',
          focusItems: [
            'Tree diffing, trie autocomplete, LRU cache (Map insertion order)',
            'Big-O analysis for virtualized lists and debounced search pipelines',
            'Practice timed coding drills across Gridwork Practice & Interview Q&A',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Async Concurrency',
          question: 'Write a Promise pool that runs at most K async tasks concurrently and resolves in original order.',
          hint: 'Maintain a worker loop of K promises pulling the next index from a shared cursor.',
        },
        {
          topic: 'Runtime Internals',
          question: 'How can a recursive Promise microtask chain freeze the browser UI while setTimeout does not?',
          hint: 'The microtask queue must drain completely before the browser can paint the next frame.',
        },
        {
          topic: 'Objects & Memory',
          question: 'How do WeakMap and WeakSet help prevent memory leaks compared to Map/Set?',
          hint: 'Weak references do not prevent GC from reclaiming key objects once no other references exist.',
        },
      ],
    },
  },
  backend: {
    fresher: {
      role: 'backend',
      level: 'fresher',
      roleLabel: 'Backend Engineer',
      levelLabel: 'Fresher (0–1 yr)',
      headline: 'Strong OOP, Java/Python internals & core DSA',
      summary: 'Master server-side language fundamentals (Java JVM & Collections or Python internals) alongside high-frequency DSA problems.',
      primaryLanguages: ['java', 'py'],
      secondaryLanguages: ['js'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'Universal DSA & Complexity Foundations',
          recommendedLang: 'java',
          focusItems: [
            'Hash Maps, Linked Lists, Stacks, Queues, Binary Search, and Sorting',
            'Recursion, Trees (DFS/BFS), and Graphs basics',
            'Articulate worst-case vs. amortized Big-O complexity clearly',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Java OOP, Collections & JVM Basics',
          recommendedLang: 'java',
          focusItems: [
            'JDK vs. JRE vs. JVM, Heap vs. Stack, and String Pool immutability',
            'Interfaces vs. Abstract classes, equals()/hashCode() contract',
            'Internal working of HashMap, ArrayList vs. LinkedList, Streams & Optional',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Concurrency Basics & Pythonic Scripting',
          recommendedLang: 'py',
          focusItems: [
            'Thread vs. Runnable, synchronized vs. volatile, and basic deadlock avoidance',
            'Python mutability, decorators, generators, and GIL overview',
            'Drill Java & Python exercises and review every marked-unknown Q&A item',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Java Collections',
          question: 'Walk through what happens internally when you call map.put(key, value) on a Java HashMap.',
          hint: 'hashCode() -> bucket index -> equals() check -> linked list or red-black tree (>= 8 entries) -> resize at load factor 0.75.',
        },
        {
          topic: 'OOP Contract',
          question: 'What happens if you override equals() without overriding hashCode()?',
          hint: 'Two logically equal objects can land in different HashMap buckets, breaking lookups and Set uniqueness.',
        },
        {
          topic: 'Concurrency',
          question: 'Why is volatile alone not enough to make count++ thread-safe?',
          hint: 'count++ is a compound read-modify-write operation; use AtomicInteger or synchronized for atomicity.',
        },
      ],
    },
    experienced: {
      role: 'backend',
      level: 'experienced',
      roleLabel: 'Backend Engineer',
      levelLabel: 'Experienced (2+ yrs)',
      headline: 'JVM/Runtime concurrency, GC tuning & high-scale DSA',
      summary: 'Focus on thread-safe collections, deadlock diagnostics, memory/GC behavior, and graph/heap/cache data structures under production load.',
      primaryLanguages: ['java', 'py'],
      secondaryLanguages: ['cpp'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'JVM Memory, GC & Lock-Free Concurrency',
          recommendedLang: 'java',
          focusItems: [
            'Classloader delegation, generational GC algorithms (G1/ZGC), and heap profiling',
            'ConcurrentHashMap internals (CAS + per-bin synchronization) vs. synchronizedMap',
            'Deadlocks, livelocks, thread pools (ExecutorService), and happens-before guarantees',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Python Concurrency & Cross-Language Trade-offs',
          recommendedLang: 'py',
          focusItems: [
            'GIL impact on CPU-bound threads vs. multiprocessing and async I/O',
            'Reference counting, cyclic GC, generators for streaming ETL pipelines',
            'Compare Java JVM vs. C++ vs. Python memory/execution trade-offs',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Production DSA Patterns',
          recommendedLang: 'java',
          focusItems: [
            'LRU/LFU caches, priority queues (rate limiters, task schedulers)',
            'Graph topological sort, shortest paths, and sliding-window telemetry',
            'Run timed mock Q&A sessions across Java and Python tracks',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Concurrency',
          question: 'How does ConcurrentHashMap achieve high read/write throughput compared to Hashtable?',
          hint: 'Volatile reads are lock-free; writes use CAS on empty bins and synchronize only on the target bucket head.',
        },
        {
          topic: 'Memory & GC',
          question: 'How do you diagnose and prevent memory leaks in a garbage-collected runtime like the JVM?',
          hint: 'Watch unbounded caches, static collections, unclosed streams, and ThreadLocal values in pooled threads.',
        },
        {
          topic: 'Python Scaling',
          question: 'When should a Python backend service use asyncio, threading, or multiprocessing?',
          hint: 'asyncio/threading for high-concurrency network I/O; multiprocessing or C/Rust extensions for CPU-bound math.',
        },
      ],
    },
  },
  embedded: {
    fresher: {
      role: 'embedded',
      level: 'fresher',
      roleLabel: 'Embedded / Systems Engineer',
      levelLabel: 'Fresher (0–1 yr)',
      headline: 'C pointers, memory layout & C++ fundamentals',
      summary: 'Zero in on hardware-close C semantics—pointers, stack/heap/segments, volatile/static, struct alignment—plus C++ RAII basics.',
      primaryLanguages: ['c', 'cpp'],
      secondaryLanguages: ['py'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'C Pointers, Memory & Process Layout',
          recommendedLang: 'c',
          focusItems: [
            'Pointer arithmetic, NULL/dangling/void pointers, and double pointers',
            'malloc, calloc, realloc, and free without leaks or double-frees',
            'Stack vs. Heap, Data, BSS, and Code/Text segments',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Keywords, Preprocessor & Struct Packing',
          recommendedLang: 'c',
          focusItems: [
            'static, const, volatile, extern—especially volatile for memory-mapped I/O',
            '#define macros (parentheses & side-effect bugs) vs. inline functions',
            'struct vs. union, memory padding/alignment, bitfields, and enums',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'C++ OOP Internals & Core DSA',
          recommendedLang: 'cpp',
          focusItems: [
            'Virtual functions, vtable/vptr, virtual destructors, and RAII',
            'Smart pointers (unique_ptr) and core STL containers (vector, map)',
            'Bit manipulation, circular buffers (queues), and linked lists in C',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'C Keywords',
          question: 'Why must a hardware status register or ISR flag be declared volatile in C?',
          hint: 'Without volatile, the compiler may cache the value in a CPU register and optimize away polling loops.',
        },
        {
          topic: 'Memory Layout',
          question: 'Why does sizeof(struct { char a; int b; char c; }) often equal 12 instead of 6, and how do you shrink it?',
          hint: 'CPU alignment pads between fields; reordering fields from largest to smallest (int, char, char) cuts it to 8.',
        },
        {
          topic: 'Pointers',
          question: 'What is the difference between const int *p and int * const p?',
          hint: 'Read right-to-left: pointer to const int (value fixed) vs. const pointer to int (address fixed).',
        },
      ],
    },
    experienced: {
      role: 'embedded',
      level: 'experienced',
      roleLabel: 'Embedded / Systems Engineer',
      levelLabel: 'Experienced (2+ yrs)',
      headline: 'Zero-overhead C++, deterministic memory & systems internals',
      summary: 'Prepare for deep questions on ABI layout, move semantics, lock-free ring buffers, undefined behavior, and real-time memory discipline.',
      primaryLanguages: ['c', 'cpp'],
      secondaryLanguages: ['py'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'C Memory Internals & Undefined Behavior',
          recommendedLang: 'c',
          focusItems: [
            'Strict aliasing, alignment constraints, endianness, and union type punning',
            'Static/extern linkage across translation units and linker symbols',
            'Custom fixed-block pool allocators vs. heap fragmentation from malloc/free',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Modern C++ Performance & Ownership',
          recommendedLang: 'cpp',
          focusItems: [
            'vtable/vptr overhead, virtual destructors, and object slicing',
            'unique_ptr vs. shared_ptr vs. weak_ptr, RAII, and Rule of Five',
            'Move semantics (std::move, lvalues/rvalues, perfect forwarding) & templates',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'STL Internals & Systems Algorithms',
          recommendedLang: 'cpp',
          focusItems: [
            'Cache locality: vector vs. list, map vs. unordered_map, priority_queue',
            'Ring buffers, state machines, bitfields, and interrupt-safe queues',
            'Complete all C and C++ practice exercises and systems Q&A drills',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'C++ Internals',
          question: 'How does the compiler implement virtual dispatch and what is the cost per object and per call?',
          hint: 'One hidden vptr per object pointing to the class vtable; one extra pointer dereference at call time.',
        },
        {
          topic: 'Modern C++',
          question: 'Explain how weak_ptr breaks reference cycles in shared_ptr graphs.',
          hint: 'weak_ptr increments the weak control-block count only and must be .lock()ed into a temporary shared_ptr to access.',
        },
        {
          topic: 'C Systems',
          question: 'Why is dynamic malloc/free often avoided in safety-critical embedded firmware?',
          hint: 'Non-deterministic allocation time, heap fragmentation over long uptimes, and out-of-memory failure modes.',
        },
      ],
    },
  },
  datascience: {
    fresher: {
      role: 'datascience',
      level: 'fresher',
      roleLabel: 'Data Science / ML Engineer',
      levelLabel: 'Fresher (0–1 yr)',
      headline: 'Pythonic data structures, memory efficiency & core DSA',
      summary: 'Master Python built-ins, comprehensions, generators, and algorithmic thinking so your coding rounds are fast, clean, and bug-free.',
      primaryLanguages: ['py'],
      secondaryLanguages: ['cpp'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'Python Data Types, Mutability & Idioms',
          recommendedLang: 'py',
          focusItems: [
            'Mutable (list, dict, set) vs. Immutable (tuple, str, int) and hashing rules',
            'List/dict comprehensions, slicing, Counter, defaultdict, and sorting with lambdas',
            'Avoid mutable default arguments and understand shallow vs. deep copy',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Generators, Decorators & Python OOP',
          recommendedLang: 'py',
          focusItems: [
            '*args/**kwargs, decorators, and generators (yield vs. return) for large datasets',
            '__init__, __new__, dunder methods, @staticmethod vs. @classmethod, and MRO',
            'Context managers (with) for safe file and dataset handling',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Universal DSA in Python',
          recommendedLang: 'py',
          focusItems: [
            'Arrays, Hash Maps, Heaps (heapq), Trees, Graphs, and Big-O complexity',
            'Reference counting, GC, and GIL basics (threading vs. multiprocessing)',
            'Complete Python practice lessons and review all 16 Python Interview Q&As',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Generators',
          question: 'Why should you stream a 10 GB CSV file with a generator (yield) instead of returning a list?',
          hint: 'A generator yields one row at a time in O(1) memory, while a list loads all rows into RAM at once.',
        },
        {
          topic: 'Mutability',
          question: 'Why can a tuple be a dictionary key in Python while a list cannot?',
          hint: 'Dict keys must be hashable and immutable; mutating a key would change its hash and corrupt bucket lookup.',
        },
        {
          topic: 'Concurrency',
          question: 'Why does multithreading in CPython not speed up a pure-Python feature-engineering loop?',
          hint: 'The GIL permits only one thread to execute Python bytecode at once; use multiprocessing or vectorized C/NumPy ops.',
        },
      ],
    },
    experienced: {
      role: 'datascience',
      level: 'experienced',
      roleLabel: 'Data Science / ML Engineer',
      levelLabel: 'Experienced (2+ yrs)',
      headline: 'CPython internals, parallelism & C++ performance bridge',
      summary: 'Stand out in senior ML/Data interviews by combining Python internals (GIL, memory, MRO, lazy iterators) with C++ performance awareness.',
      primaryLanguages: ['py', 'cpp'],
      secondaryLanguages: ['c'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'CPython Memory, GIL & Parallel Pipelines',
          recommendedLang: 'py',
          focusItems: [
            'Reference counting, cyclic GC pauses, and __slots__ memory savings',
            'GIL release in C extensions (NumPy/PyTorch), multiprocessing vs. threading',
            'Lazy iterator chains and custom context managers for GPU/DB resources',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Advanced Python OOP & Decorators',
          recommendedLang: 'py',
          focusItems: [
            '__new__ vs. __init__, dataclasses, descriptors, and C3 MRO resolution',
            'Parameterized decorators for caching, retry policies, and profiling',
            'Type hints, protocols, and clean pipeline abstractions',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Algorithms & C++ Performance Trade-offs',
          recommendedLang: 'cpp',
          focusItems: [
            'Priority queues (top-K retrieval), tries, graphs, and dynamic programming',
            'Why inference engines use C++: contiguous vector memory, RAII, and move semantics',
            'Practice algorithmic drills across Python and C++ in Gridwork',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Python Internals',
          question: 'How does CPython resolve method lookup in a diamond inheritance hierarchy?',
          hint: 'C3 linearization computes a deterministic Method Resolution Order (inspectable via Cls.__mro__).',
        },
        {
          topic: 'Memory & Speed',
          question: 'How do NumPy/PyTorch bypass the Python GIL for fast numerical computation?',
          hint: 'Their compiled C/C++ kernels operate on contiguous native buffers and explicitly release the GIL while running.',
        },
        {
          topic: 'OOP Lifecycle',
          question: 'When would you override __new__ instead of __init__ in Python?',
          hint: 'When customizing instance creation itself—such as subclassing immutable types (str/tuple) or returning cached singletons.',
        },
      ],
    },
  },
  fullstack: {
    fresher: {
      role: 'fullstack',
      level: 'fresher',
      roleLabel: 'Full-Stack Engineer',
      levelLabel: 'Fresher (0–1 yr)',
      headline: 'JavaScript + Backend OOP + Universal DSA',
      summary: 'Cover both sides of the stack cleanly: JavaScript async/runtime mastery for the browser plus Java or Python OOP & DSA for the server.',
      primaryLanguages: ['js', 'py'],
      secondaryLanguages: ['java'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'Universal DSA & Control Flow',
          recommendedLang: 'js',
          focusItems: [
            'Arrays, Strings, Hash Maps, Linked Lists, Stacks, Queues, Trees',
            'Pass-by-value vs. reference semantics across JS and Python/Java',
            'Big-O time/space reasoning for API pagination and search',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'JavaScript Runtime & Async Flows',
          recommendedLang: 'js',
          focusItems: [
            'Closures, hoisting, this binding, prototypes, and shallow vs. deep copy',
            'Event Loop (Microtask vs. Callback Queue), Promises, and async/await',
            'Complete all 12 live JavaScript lessons in Gridwork Practice',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'Backend Language Checklists (Python or Java)',
          recommendedLang: 'py',
          focusItems: [
            'OOP pillars (Encapsulation, Abstraction, Inheritance, Polymorphism)',
            'Python decorators/generators/GIL or Java HashMap/Streams/Multithreading',
            'Compare Paradigm, Memory, Typing & Execution across all 5 languages',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Async JS',
          question: 'Compare Promise.all, Promise.allSettled, Promise.race, and Promise.any for fetching dashboard widgets.',
          hint: 'Use allSettled when partial widget failures should still render the rest of the page.',
        },
        {
          topic: 'Cross-Stack Comparison',
          question: 'How does JavaScript’s single-threaded Event Loop handle concurrent requests compared to Java’s thread-per-request model?',
          hint: 'JS delegates I/O asynchronously via libuv/browser APIs on one thread; Java schedules OS/virtual threads across cores.',
        },
        {
          topic: 'DSA',
          question: 'Design a word-frequency counter and explain its time and space complexity.',
          hint: 'Single pass over tokens with a Hash Map gives O(N) time and O(U) space for U unique words.',
        },
      ],
    },
    experienced: {
      role: 'fullstack',
      level: 'experienced',
      roleLabel: 'Full-Stack Engineer',
      levelLabel: 'Experienced (2+ yrs)',
      headline: 'End-to-end runtime mastery, concurrency & architecture',
      summary: 'Sharpen senior-level command of JS event-loop internals, JVM/Python backend concurrency, and algorithmic trade-offs across the stack.',
      primaryLanguages: ['js', 'java'],
      secondaryLanguages: ['py'],
      phases: [
        {
          phase: 'Week 1',
          duration: '7 days',
          title: 'JS Runtime & State Performance',
          recommendedLang: 'js',
          focusItems: [
            'Microtask scheduling, async cancellation, debounce/throttle, and memoization',
            'Prototypal delegation, immutable updates, and memory leak detection',
            'Type coercion pitfalls and defensive API boundary validation',
          ],
        },
        {
          phase: 'Week 2',
          duration: '7 days',
          title: 'Backend Concurrency & Data Structures',
          recommendedLang: 'java',
          focusItems: [
            'Java ConcurrentHashMap, ExecutorService, synchronized vs. volatile, GC behavior',
            'Python GIL trade-offs, generators, and async I/O workers',
            'Cross-language typing & memory model comparison for service selection',
          ],
        },
        {
          phase: 'Week 3',
          duration: '7 days',
          title: 'System-Adjacent DSA & Interview Drills',
          recommendedLang: 'js',
          focusItems: [
            'LRU Cache, Trie search, Graphs (dependency resolution), and Heaps',
            'Review all marked-unknown questions across JS & Java/Python Q&A',
            'Run timed cross-language practice and comparison drills across all 5 tracks',
          ],
        },
      ],
      commonQuestions: [
        {
          topic: 'Concurrency',
          question: 'When does a Node.js event loop become a bottleneck, and how do you offload CPU-heavy work?',
          hint: 'CPU-bound loops block the single thread; offload to Worker Threads, separate services, or native bindings.',
        },
        {
          topic: 'Java Backend',
          question: 'Explain the equals() / hashCode() contract and how HashMap handles hash collisions in Java 8+.',
          hint: 'Equal objects must share a hashCode; buckets convert from linked lists to red-black trees beyond threshold 8.',
        },
        {
          topic: 'Architecture',
          question: 'Compare static strong typing (Java/C++) with dynamic typing (Python/JS) for large multi-team codebases.',
          hint: 'Static typing catches interface regressions at compile time and aids refactoring; dynamic typing accelerates small prototypes.',
        },
      ],
    },
  },
};
