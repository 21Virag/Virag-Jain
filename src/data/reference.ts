import type { ConceptItem, LangId, QaItem } from '../types/gridwork';

export interface LanguageReferenceBank {
  concepts: ConceptItem[];
  qa: QaItem[];
}

export const REFERENCE_BANK: Record<LangId, LanguageReferenceBank> = {
  c: {
    concepts: [
      {
        id: 'c-c1',
        title: 'Pointer arithmetic & array decay',
        body: 'Adding n to a pointer T* advances the address by n * sizeof(T) bytes. In most expressions an array name decays to a pointer to its first element, so a[i] is defined as *(a + i).',
        code: 'int a[3] = {10, 20, 30};\nint *p = a;\nint second = *(p + 1); // 20',
      },
      {
        id: 'c-c2',
        title: 'NULL, dangling & void pointers',
        body: 'NULL indicates a pointer targets no valid object. A dangling pointer still holds the address of freed or out-of-scope memory—set pointers to NULL after free(). void* is a generic pointer that must be cast to a typed pointer before dereferencing or arithmetic.',
        code: 'int *p = malloc(sizeof(int));\nfree(p);\np = NULL;',
      },
      {
        id: 'c-c3',
        title: 'malloc, calloc, realloc & free',
        body: 'malloc(bytes) allocates uninitialized heap memory; calloc(n, size) allocates and zero-fills; realloc(ptr, newBytes) resizes a block (assign to a temp pointer first to avoid leaks on failure); free(ptr) releases it.',
        code: 'int *buf = calloc(4, sizeof(int));\nint *tmp = realloc(buf, 8 * sizeof(int));\nif (tmp) buf = tmp;\nfree(buf);',
      },
      {
        id: 'c-c4',
        title: 'Process memory layout',
        body: 'A compiled C binary divides virtual memory into Code/Text (read-only machine instructions), Data (initialized globals/statics), BSS (zero-initialized globals/statics), Heap (manual dynamic allocation growing upward), and Stack (call frames and locals growing downward).',
      },
      {
        id: 'c-c5',
        title: 'Stack vs. Heap allocation',
        body: 'Stack frames allocate and reclaim in O(1) via the stack pointer, have fixed size limits, and die on function return. Heap memory persists across scopes until free() is called, at the cost of allocator overhead and potential fragmentation.',
      },
      {
        id: 'c-c6',
        title: 'static, const, volatile & extern',
        body: 'static gives internal file linkage to globals or persistent lifetime to locals. const forbids writes through that binding. volatile tells the compiler the value can change externally (hardware registers, signal handlers, ISRs) so it never caches reads in a register. extern declares a symbol defined in another translation unit.',
        code: 'static int calls = 0;\nvolatile uint32_t *status_reg;',
      },
      {
        id: 'c-c7',
        title: '#define macros vs. inline functions',
        body: 'Preprocessor macros perform raw textual replacement before compilation—no type checking, and arguments can be evaluated twice (e.g. SQ(i++)). static inline functions provide type safety, single evaluation, and scope rules with comparable speed.',
        code: '#define SQ(x) ((x) * (x)) // unsafe on i++\nstatic inline int sq(int x) { return x * x; }',
      },
      {
        id: 'c-c8',
        title: 'struct vs. union (padding & alignment)',
        body: 'A struct allocates distinct offsets for every field, adding alignment padding so CPU reads stay word-aligned. A union overlays all fields at offset 0 so only one member is active at a time and sizeof(union) equals the largest aligned member.',
        code: 'struct S { char c; int x; }; // typically 8 bytes\nunion U  { char c; int x; }; // 4 bytes',
      },
      {
        id: 'c-c9',
        title: 'enum constants',
        body: 'Enumerations assign readable names to integer constants starting at 0 unless overridden, making state machines and switch statements self-documenting.',
        code: 'enum State { IDLE = 0, RUNNING, DONE };',
      },
      {
        id: 'c-c10',
        title: 'Pass-by-value & simulating pass-by-reference',
        body: 'C is strictly pass-by-value. To mutate a caller variable inside a function, pass its address (&x) and dereference the pointer (*p) inside the callee.',
        code: 'void inc(int *p) { (*p)++; }\nint x = 5; inc(&x); // x is 6',
      },
      {
        id: 'c-c11',
        title: 'Null-terminated strings',
        body: 'C strings are char arrays ending with the sentinel byte \'\\0\'. Always allocate length + 1 bytes and prefer bounded helpers like snprintf and strncpy/strlcpy to avoid buffer overflows.',
        code: 'char msg[6] = "hello"; // includes \'\\0\'',
      },
      {
        id: 'c-c12',
        title: 'const pointer positions',
        body: 'Read declarations right-to-left: const int *p is a pointer to a constant int (cannot modify *p); int * const p is a constant pointer to a mutable int (cannot reassign p).',
        code: 'const int *a; // *a read-only\nint * const b = &x; // b cannot be repointed',
      },
      {
        id: 'c-c13',
        title: 'Function pointers & callbacks',
        body: 'A function pointer stores the entry address of a function, enabling callbacks (like qsort comparators), dispatch tables, and lightweight polymorphism in C.',
        code: 'int (*cmp)(const void *, const void *);',
      },
      {
        id: 'c-c14',
        title: 'Bitwise operators & masks',
        body: 'Systems code manipulates hardware flags using & (mask/test), | (set), ^ (toggle), ~ (invert), and << / >> (shift). Always use unsigned types when shifting.',
        code: 'flags |= (1u << 3);  // set bit 3\nflags &= ~(1u << 3); // clear bit 3',
      },
      {
        id: 'c-c15',
        title: 'Header guards & translation units',
        body: 'Each .c file compiles independently into an object file before linking. Include guards (#ifndef / #define / #endif) prevent duplicate declarations when headers include each other.',
      },
      {
        id: 'c-c16',
        title: 'Undefined behavior (UB)',
        body: 'Out-of-bounds access, dereferencing NULL/dangling pointers, signed integer overflow, and reading uninitialized memory invoke UB—the compiler is allowed to assume UB never happens and optimize aggressively.',
      },
    ],
    qa: [
      {
        id: 'c-q1',
        question: 'What is the difference between malloc and calloc?',
        answer: 'malloc(size) allocates a single uninitialized block of size bytes (contains indeterminate garbage). calloc(count, size) allocates count * size bytes and zero-initializes every byte, which is slightly slower when you immediately overwrite the buffer.',
      },
      {
        id: 'c-q2',
        question: 'What is a dangling pointer and how do you prevent it?',
        answer: 'A dangling pointer refers to memory that has already been freed or a local stack variable whose function has returned. Prevent it by setting pointers to NULL immediately after free() and never returning the address of a local non-static variable.',
      },
      {
        id: 'c-q3',
        question: 'Why does sizeof(struct { char a; int b; char c; }) often equal 12 instead of 6?',
        answer: 'CPUs access 4-byte ints fastest on 4-byte aligned addresses. The compiler inserts 3 padding bytes after a and 3 trailing bytes after c so arrays of the struct stay aligned. Reordering fields largest-to-smallest (int b; char a; char c;) shrinks it to 8 bytes.',
      },
      {
        id: 'c-q4',
        question: 'How does struct differ from union?',
        answer: 'A struct gives each member its own separate memory offset so all fields hold values simultaneously. A union places all members at the exact same address, so writing one overwrites the others and its size is determined by its largest member.',
      },
      {
        id: 'c-q5',
        question: 'What does the volatile keyword tell the compiler?',
        answer: 'volatile tells the compiler the object’s value may change outside the current thread of execution (such as a memory-mapped hardware register or interrupt service routine). Every read and write must hit memory rather than being cached in a CPU register or optimized out.',
      },
      {
        id: 'c-q6',
        question: 'What are the two meanings of static in C?',
        answer: 'Inside a function, static gives a local variable static storage duration so it initializes once and keeps its value across calls. At file scope, static restricts linkage to that single translation unit, hiding the symbol from the linker.',
      },
      {
        id: 'c-q7',
        question: 'Why prefer static inline functions over #define macros?',
        answer: 'Macros are blind text substitutions that lack type checking, ignore scope, and evaluate side-effecting arguments multiple times (e.g. MAX(a++, b++)). Inline functions check argument types, evaluate each argument once, and work cleanly in debuggers.',
      },
      {
        id: 'c-q8',
        question: 'Walk through the segments of a C process memory layout.',
        answer: 'From low to high addresses: Text/Code (machine instructions, read-only), Data (initialized globals/statics), BSS (zero-initialized globals/statics), Heap (malloc/free allocations growing up), and Stack (function frames and local variables growing down).',
      },
      {
        id: 'c-q9',
        question: 'What is a void pointer and where is it used?',
        answer: 'void* is a generic pointer that can hold the address of any data type without an explicit cast. It powers generic C APIs like malloc, memcpy, and qsort, though you must cast it to a concrete type before dereferencing or doing pointer arithmetic.',
      },
      {
        id: 'c-q10',
        question: 'What is the difference between const int *p and int * const p?',
        answer: 'const int *p is a mutable pointer to a constant int (you can repoint p, not modify *p). int * const p is a constant pointer to a mutable int (you can modify *p, not repoint p).',
      },
      {
        id: 'c-q11',
        question: 'What does extern do?',
        answer: 'extern declares a global variable or function without defining (allocating) it, telling the compiler its storage lives in another .c translation unit to be resolved by the linker.',
      },
      {
        id: 'c-q12',
        question: 'Why should you never assign realloc directly back to the original pointer?',
        answer: 'If realloc fails to grow the block it returns NULL while leaving the original memory allocated. Overwriting ptr = realloc(ptr, n) loses the only reference to the original block, causing a memory leak. Always capture into a temporary pointer first.',
      },
      {
        id: 'c-q13',
        question: 'Why does sizeof(arr) behave differently inside a function parameter?',
        answer: 'When an array is passed to a function, it decays into a pointer to its first element. Inside the function, sizeof(arr) returns the size of a pointer (typically 8 bytes on 64-bit), not the array’s total byte length—so always pass the element count separately.',
      },
      {
        id: 'c-q14',
        question: 'How does pointer arithmetic work on int* vs. char*?',
        answer: 'Incrementing a char* advances by 1 byte, while incrementing an int* advances by sizeof(int) bytes (usually 4). Subtracting two pointers into the same array yields the number of elements between them, not raw bytes.',
      },
      {
        id: 'c-q15',
        question: 'How do you check whether a machine is little-endian or big-endian in C?',
        answer: 'Store uint16_t x = 1; and inspect its first byte via unsigned char *b = (unsigned char *)&x;. If *b == 1, the least significant byte is at the lowest address (little-endian); otherwise it is big-endian.',
      },
      {
        id: 'c-q16',
        question: 'What happens if you free the same pointer twice?',
        answer: 'Double-free is undefined behavior that corrupts the heap allocator’s free-list metadata and can cause crashes or security vulnerabilities. Setting pointers to NULL after free() makes a subsequent free(NULL) a safe no-op.',
      },
    ],
  },
  cpp: {
    concepts: [
      {
        id: 'cpp-c1',
        title: 'Virtual functions, vtable & vptr',
        body: 'Declaring a member function virtual enables runtime dynamic dispatch. The compiler generates a static vtable of function pointers per polymorphic class, and each instance stores a hidden vptr pointing to its class’s vtable.',
        code: 'struct Shape {\n  virtual double area() const = 0;\n  virtual ~Shape() = default;\n};',
      },
      {
        id: 'cpp-c2',
        title: 'Pure virtual functions & abstract classes',
        body: 'Writing = 0 on a virtual function makes it pure virtual and turns the class into an abstract interface that cannot be instantiated until a derived class implements every pure virtual method.',
      },
      {
        id: 'cpp-c3',
        title: 'Virtual destructors',
        body: 'Any class intended to be deleted via a Base* MUST have a virtual destructor. Otherwise delete basePtr invokes only ~Base(), skipping ~Derived() and causing undefined behavior and resource leaks.',
      },
      {
        id: 'cpp-c4',
        title: 'RAII (Resource Acquisition Is Initialization)',
        body: 'Tie resource lifetime (heap memory, file handles, mutexes) to stack object lifetime: acquire in the constructor, release in the destructor. Stack unwinding guarantees deterministic cleanup even when exceptions occur.',
        code: '{\n  std::lock_guard<std::mutex> lock(m);\n} // mutex unlocks automatically here',
      },
      {
        id: 'cpp-c5',
        title: 'Smart pointers: unique_ptr, shared_ptr & weak_ptr',
        body: 'unique_ptr enforces exclusive ownership with zero runtime overhead. shared_ptr uses atomic reference counting for shared ownership. weak_ptr observes a shared_ptr without owning it, breaking cyclic references.',
        code: 'auto u = std::make_unique<int>(42);\nauto s = std::make_shared<int>(7);\nstd::weak_ptr<int> w = s;',
      },
      {
        id: 'cpp-c6',
        title: 'Move semantics (std::move, lvalues vs. rvalues)',
        body: 'lvalues have addressable identity; rvalues are expiring temporaries. std::move casts an lvalue into an rvalue reference (T&&) so move constructors steal internal pointers in O(1) instead of deep-copying.',
        code: 'std::vector<int> a = {1, 2, 3};\nstd::vector<int> b = std::move(a);',
      },
      {
        id: 'cpp-c7',
        title: 'STL: vector, set & priority_queue',
        body: 'std::vector stores elements contiguously (fast cache iteration, amortized O(1) push_back). std::set is a sorted red-black tree (O(log n)). std::priority_queue is a binary max-heap by default (O(1) top, O(log n) push/pop).',
      },
      {
        id: 'cpp-c8',
        title: 'STL: map vs. unordered_map & iterators',
        body: 'std::map keeps keys sorted in O(log n) using a red-black tree. std::unordered_map uses hashing for average O(1) lookup (O(n) worst case). Be aware of iterator invalidation—e.g. vector reallocation invalidates all iterators.',
      },
      {
        id: 'cpp-c9',
        title: 'Function/operator overloading vs. overriding',
        body: 'Overloading defines multiple functions with the same name and distinct parameter lists resolved at compile time. Overriding replaces a base virtual function with the same signature at runtime (always write override).',
      },
      {
        id: 'cpp-c10',
        title: 'Generic templates',
        body: 'Templates generate type-specific machine code at compile time with zero virtual-dispatch cost. Constraints (C++20 concepts) express clear requirements on template parameters.',
        code: 'template <typename T>\nT maxOf(T a, T b) { return a > b ? a : b; }',
      },
      {
        id: 'cpp-c11',
        title: 'References vs. pointers',
        body: 'A reference (T&) is a non-null, non-rebindable alias for an existing object. A pointer (T*) can be nullptr, reassigned, or participate in pointer arithmetic. Prefer const T& for read-only parameters.',
      },
      {
        id: 'cpp-c12',
        title: 'Rule of Zero / Rule of Five',
        body: 'Prefer Rule of Zero by managing resources with RAII members (vector, string, unique_ptr). If you manually manage a raw resource, define destructor, copy ctor, copy assign, move ctor, and move assign.',
      },
      {
        id: 'cpp-c13',
        title: 'const correctness & constexpr',
        body: 'Mark non-mutating member functions const so they can be called on const objects. Use constexpr to evaluate values and functions at compile time.',
      },
      {
        id: 'cpp-c14',
        title: 'Lambdas & capture lists',
        body: 'Lambdas create lightweight anonymous function objects: [x] captures by value, [&x] by reference, and [x = std::move(p)] moves into the closure.',
        code: 'auto scale = [factor](int n) { return n * factor; };',
      },
      {
        id: 'cpp-c15',
        title: 'Object slicing',
        body: 'Passing or storing a derived object by value as its Base type copies only the Base subobject and drops derived members and vtable behavior. Pass polymorphic types by reference or smart pointer.',
      },
      {
        id: 'cpp-c16',
        title: 'std::optional & std::string_view',
        body: 'std::optional<T> models an absent value without heap allocation or sentinel numbers. std::string_view provides a non-owning read-only slice over character data with zero copies.',
      },
    ],
    qa: [
      {
        id: 'cpp-q1',
        question: 'How do virtual functions work under the hood (vtable & vptr)?',
        answer: 'Each class with virtual methods has a static vtable listing pointers to its virtual overrides. Every instance holds a hidden vptr pointing to its dynamic class’s vtable, so base->fn() looks up the override at runtime in one pointer indirection.',
      },
      {
        id: 'cpp-q2',
        question: 'Why must a polymorphic base class have a virtual destructor?',
        answer: 'If you delete a Derived object through a Base* without a virtual destructor, C++ invokes only ~Base() and skips ~Derived(). That leaks derived resources and is undefined behavior.',
      },
      {
        id: 'cpp-q3',
        question: 'Compare unique_ptr, shared_ptr, and weak_ptr.',
        answer: 'unique_ptr owns exclusively with zero size overhead and cannot be copied (only moved). shared_ptr shares ownership via an atomic reference count. weak_ptr observes a shared_ptr without incrementing the strong count, breaking reference cycles.',
      },
      {
        id: 'cpp-q4',
        question: 'What is RAII and why is it central to modern C++?',
        answer: 'Resource Acquisition Is Initialization ties a resource (memory, lock, socket) to an object’s constructor and destructor. Because C++ deterministically destroys stack objects when leaving scope—even during exceptions—cleanup cannot be forgotten.',
      },
      {
        id: 'cpp-q5',
        question: 'What does std::move actually do, and how do lvalues differ from rvalues?',
        answer: 'lvalues name persistent objects with an address; rvalues are temporary values. std::move does not move bytes itself—it unconditionally casts its argument to an rvalue reference (T&&) so move constructors can steal resources instead of deep-copying.',
      },
      {
        id: 'cpp-q6',
        question: 'When should you choose std::map vs. std::unordered_map?',
        answer: 'Use std::unordered_map for fastest average O(1) lookup when ordering doesn’t matter. Use std::map (red-black tree, O(log n)) when you need sorted iteration, range queries (lower_bound), or predictable worst-case latency without hash collisions.',
      },
      {
        id: 'cpp-q7',
        question: 'What is the difference between overloading and overriding?',
        answer: 'Overloading reuses a function or operator name with different parameter types in the same scope (compile-time resolution). Overriding redefines a base class virtual function with the exact same signature in a derived class (runtime dispatch).',
      },
      {
        id: 'cpp-q8',
        question: 'Why is std::vector usually faster than std::list even when inserting/scanning?',
        answer: 'std::vector stores elements in one contiguous block so CPU caches prefetch neighboring items efficiently. std::list allocates each node separately on the heap, causing frequent cache misses and extra allocator overhead.',
      },
      {
        id: 'cpp-q9',
        question: 'What happens to std::vector iterators when push_back triggers reallocation?',
        answer: 'When size exceeds capacity, vector allocates a larger buffer, moves/copies elements over, and frees the old buffer—invalidating all existing pointers, references, and iterators. Call reserve() beforehand when the size is known.',
      },
      {
        id: 'cpp-q10',
        question: 'What is a pure virtual function?',
        answer: 'A virtual function declared with = 0 that has no required base implementation. It makes the class abstract so it cannot be instantiated directly and forces subclasses to provide an implementation.',
      },
      {
        id: 'cpp-q11',
        question: 'What is the difference between a pointer and a reference?',
        answer: 'A reference must bind to a valid object on creation and cannot be null or rebound later. A pointer can be nullptr, reassigned to other addresses, and supports pointer arithmetic.',
      },
      {
        id: 'cpp-q12',
        question: 'Explain the Rule of Zero and Rule of Five.',
        answer: 'Rule of Zero: compose classes from RAII types so you write no custom destructors or copy/move operations. Rule of Five: if you manage a raw resource manually, explicitly define or delete the destructor, copy/move constructors, and copy/move assignment operators.',
      },
      {
        id: 'cpp-q13',
        question: 'What is object slicing and how do you avoid it?',
        answer: 'Assigning or passing a Derived object to a Base parameter by value copies only the Base portion, slicing off derived fields and dynamic type. Pass polymorphic objects by reference (Base&) or smart pointer.',
      },
      {
        id: 'cpp-q14',
        question: 'How does std::priority_queue work and how do you make a min-heap?',
        answer: 'priority_queue adapts a vector into a binary heap with O(1) top and O(log n) push/pop. It is a max-heap by default; create a min-heap with std::priority_queue<int, std::vector<int>, std::greater<int>>.',
      },
      {
        id: 'cpp-q15',
        question: 'Why prefer std::make_unique and std::make_shared over raw new?',
        answer: 'They eliminate raw new/delete, ensure exception safety during argument evaluation, and make_shared combines the object and control block into a single heap allocation for better cache locality.',
      },
      {
        id: 'cpp-q16',
        question: 'Why are templates instantiated in headers rather than .cpp files?',
        answer: 'The compiler needs the full template definition at the point where it is instantiated for a specific type T to generate the concrete machine code.',
      },
    ],
  },
  java: {
    concepts: [
      {
        id: 'java-c1',
        title: 'JDK vs. JRE vs. JVM & Classloaders',
        body: 'The JVM executes .class bytecode on the host OS. JRE bundles the JVM plus standard class libraries. JDK includes JRE plus javac and developer tools. Classloaders load classes dynamically via parent delegation (Bootstrap -> Platform -> Application).',
      },
      {
        id: 'java-c2',
        title: 'JVM Heap vs. Stack & Garbage Collection',
        body: 'Objects live on the shared Heap (Young/Eden, Survivor, Old generations); each thread gets its own Stack for call frames, local primitives, and object references. Generational collectors (G1, ZGC) reclaim unreachable objects automatically.',
      },
      {
        id: 'java-c3',
        title: 'Interfaces vs. Abstract classes',
        body: 'A class can implement multiple interfaces (capability contracts, default/static methods, constants) but extend only one abstract class (shared mutable state, constructors, protected helpers).',
      },
      {
        id: 'java-c4',
        title: 'final, finally & finalize',
        body: 'final locks a variable reference, prevents method overriding, or forbids subclassing. finally executes cleanup after try/catch regardless of exceptions. finalize() is a deprecated GC hook—use try-with-resources (AutoCloseable) instead.',
      },
      {
        id: 'java-c5',
        title: 'String Pool & immutability',
        body: 'String literals are interned in the String Pool inside the heap. Immutability makes Strings thread-safe, secure for class names/paths, and safe to cache hash codes for HashMap keys. Use StringBuilder for heavy loop concatenation.',
        code: 'String a = "grid";\nString b = "grid";\na == b; // true (same pooled literal)\na.equals(new String("grid")); // true',
      },
      {
        id: 'java-c6',
        title: 'equals() vs. hashCode() contract',
        body: 'If a.equals(b) is true, a.hashCode() MUST equal b.hashCode(). Breaking this contract causes HashMap and HashSet to lose entries because lookups check the hash bucket first.',
      },
      {
        id: 'java-c7',
        title: 'Internal working of HashMap & HashSet',
        body: 'HashMap computes a spread hash to pick a bucket index. Collisions form a linked list and convert to a balanced red-black tree once a bucket reaches 8 nodes (since Java 8), keeping worst-case lookup O(log n). HashSet delegates to a HashMap.',
      },
      {
        id: 'java-c8',
        title: 'ArrayList vs. LinkedList & ConcurrentHashMap',
        body: 'ArrayList uses a resizable backing array (O(1) random access, cache-friendly). LinkedList is doubly linked (O(n) indexed lookup). ConcurrentHashMap offers thread-safe concurrency using lock-free reads and fine-grained per-bucket CAS/synchronization.',
      },
      {
        id: 'java-c9',
        title: 'Thread vs. Runnable & ExecutorService',
        body: 'Implementing Runnable (or Callable<V>) decouples the task from the thread mechanism and lets your class extend another base class. In production, submit tasks to an ExecutorService thread pool instead of spawning raw threads.',
      },
      {
        id: 'java-c10',
        title: 'synchronized, volatile & Deadlocks',
        body: 'synchronized provides mutual exclusion and memory visibility across threads. volatile guarantees visibility and ordering across threads without atomicity for compound writes. Avoid deadlocks by acquiring locks in a consistent global order or using timeouts.',
      },
      {
        id: 'java-c11',
        title: 'Lambda expressions & Functional Interfaces',
        body: 'A functional interface has exactly one abstract method (e.g. Predicate, Function, Consumer, Comparator). Lambdas provide concise inline implementations.',
        code: 'names.sort((a, b) -> Integer.compare(a.length(), b.length()));',
      },
      {
        id: 'java-c12',
        title: 'Streams API',
        body: 'Streams express lazy, composable data pipelines (filter, map, flatMap, reduce, collect) without mutating the source collection. Execution begins only when a terminal operation runs.',
        code: 'int sum = nums.stream().filter(n -> n > 0).mapToInt(n -> n).sum();',
      },
      {
        id: 'java-c13',
        title: 'Optional<T>',
        body: 'Optional explicitly models a potentially absent return value so callers handle emptiness via map, orElse, or orElseThrow instead of risking NullPointerException.',
        code: 'Optional.ofNullable(name).map(String::trim).orElse("Guest");',
      },
      {
        id: 'java-c14',
        title: 'Checked vs. unchecked exceptions',
        body: 'Checked exceptions (IOException) must be declared or caught at compile time. Unchecked RuntimeExceptions (IllegalArgumentException, NullPointerException) signal programming bugs.',
      },
      {
        id: 'java-c15',
        title: 'Pass-by-value of object references',
        body: 'Java is strictly pass-by-value. Passing an object copies the reference value: mutating fields through that reference affects the caller’s object, while reassigning the parameter does not.',
      },
      {
        id: 'java-c16',
        title: 'Records & sealed classes',
        body: 'record Point(int x, int y) {} generates an immutable data carrier with constructor, accessors, equals, hashCode, and toString. Sealed classes restrict which subclasses may extend a hierarchy.',
      },
    ],
    qa: [
      {
        id: 'java-q1',
        question: 'Explain JDK vs. JRE vs. JVM.',
        answer: 'JVM executes compiled Java bytecode and manages memory/GC. JRE includes the JVM plus standard runtime libraries needed to run apps. JDK contains the JRE plus development tools like javac, javadoc, and debuggers.',
      },
      {
        id: 'java-q2',
        question: 'How does HashMap work internally in Java 8+?',
        answer: 'put(k, v) hashes k to compute a bucket index in an array of nodes. On collision it compares keys with equals() along a bucket linked list; if a bucket grows past 8 nodes (and table size >= 64) it treeifies into a red-black tree to guarantee O(log n) worst-case lookup. It doubles capacity at load factor 0.75.',
      },
      {
        id: 'java-q3',
        question: 'Why must equals() and hashCode() always be overridden together?',
        answer: 'Hash-based collections look up objects by hashCode() bucket first and then verify with equals(). If two equal objects return different hash codes, HashMap.get() searches the wrong bucket and fails to find the entry.',
      },
      {
        id: 'java-q4',
        question: 'Why are Java Strings immutable and what is the String Pool?',
        answer: 'Immutability lets the JVM safely share String literals in the String Pool, guarantees thread safety, prevents security tampering of paths/URLs, and lets String cache its hashCode once for fast HashMap lookups.',
      },
      {
        id: 'java-q5',
        question: 'What is the difference between final, finally, and finalize?',
        answer: 'final prevents reassigning a variable, overriding a method, or extending a class. finally is a block that always runs after try/catch for cleanup. finalize() is a deprecated GC callback replaced by AutoCloseable and try-with-resources.',
      },
      {
        id: 'java-q6',
        question: 'How does ConcurrentHashMap achieve thread safety without locking the entire map?',
        answer: 'In Java 8+, reads are lock-free using volatile node fields. Writes use lock-free CAS (Compare-And-Swap) when inserting into an empty bucket and synchronize only on the first node of the specific bucket when a collision occurs.',
      },
      {
        id: 'java-q7',
        question: 'Compare ArrayList vs. LinkedList.',
        answer: 'ArrayList wraps a dynamic array with O(1) random access and great CPU cache locality. LinkedList is a doubly linked list with O(n) indexed access and higher per-node memory overhead; ArrayList is faster for almost all workloads except frequent head/deque mutations (where ArrayDeque is still preferred).',
      },
      {
        id: 'java-q8',
        question: 'What is the difference between synchronized and volatile?',
        answer: 'synchronized ensures both mutual exclusion (one thread at a time) and memory visibility. volatile ensures visibility and prevents instruction reordering across threads, but does NOT make compound actions like count++ atomic.',
      },
      {
        id: 'java-q9',
        question: 'What causes a Deadlock and how do you prevent it?',
        answer: 'A deadlock occurs when threads hold locks while cyclically waiting for each other’s locks (mutual exclusion, hold-and-wait, no preemption, circular wait). Break it by enforcing a consistent lock acquisition order or using ReentrantLock.tryLock() with timeouts.',
      },
      {
        id: 'java-q10',
        question: 'When should you choose an Interface vs. an Abstract class?',
        answer: 'Use an interface to define a shared capability contract across unrelated classes (a class can implement many). Use an abstract class when closely related classes need shared mutable fields, constructors, or protected state.',
      },
      {
        id: 'java-q11',
        question: 'Why prefer implementing Runnable over extending Thread?',
        answer: 'Java supports single class inheritance, so implementing Runnable keeps your class free to extend another class, cleanly separates the task from execution, and integrates directly with ExecutorService thread pools.',
      },
      {
        id: 'java-q12',
        question: 'How does JVM Garbage Collection work?',
        answer: 'Most objects die young (weak generational hypothesis). Objects allocate in Eden, survive minor GCs through Survivor spaces, and promote to Old Gen. Collectors like G1 and ZGC trace live object graphs from GC roots and compact free space with minimal pauses.',
      },
      {
        id: 'java-q13',
        question: 'What is the difference between intermediate and terminal operations in Java Streams?',
        answer: 'Intermediate operations (filter, map, sorted) are lazy—they return a new Stream and do no work until a terminal operation (collect, count, reduce, forEach) triggers evaluation and closes the stream.',
      },
      {
        id: 'java-q14',
        question: 'How does Optional<T> improve API design?',
        answer: 'Returning Optional<T> forces callers to consciously handle missing values with orElse, orElseGet, or map instead of silently dereferencing null. Avoid using Optional for class fields or method parameters.',
      },
      {
        id: 'java-q15',
        question: 'How does Java Classloader parent delegation work?',
        answer: 'When asked to load a class, a classloader first delegates upward to its parent (Application -> Platform -> Bootstrap). Only if no parent finds the class does the child attempt to load it, protecting core java.* classes from spoofing.',
      },
      {
        id: 'java-q16',
        question: 'Is Java pass-by-value or pass-by-reference?',
        answer: 'Always pass-by-value. For objects, the value passed is a copy of the reference—so you can mutate the object’s state through it, but reassigning the parameter variable does not change the caller’s reference.',
      },
    ],
  },
  py: {
    concepts: [
      {
        id: 'py-c1',
        title: 'Mutable vs. Immutable objects',
        body: 'Lists, dicts, and sets are mutable (can change in place, not hashable). Tuples, strings, ints, and frozensets are immutable (hashable, safe as dict keys). Never use a mutable object like [] as a default argument.',
        code: 'def add_item(x, bucket=None):\n    bucket = [] if bucket is None else bucket\n    bucket.append(x)\n    return bucket',
      },
      {
        id: 'py-c2',
        title: 'List, dict & set comprehensions',
        body: 'Comprehensions express map/filter loops concisely and run faster than manual append loops. Use parentheses (x for x in xs) for lazy generator expressions on large streams.',
        code: 'lengths = {w: len(w) for w in words if w}',
      },
      {
        id: 'py-c3',
        title: '*args and **kwargs',
        body: '*args collects extra positional arguments into a tuple; **kwargs collects extra keyword arguments into a dict. They also unpack sequences and dicts at call sites.',
        code: 'def log_call(*args, **kwargs):\n    return args, kwargs',
      },
      {
        id: 'py-c4',
        title: 'Decorators & @functools.wraps',
        body: 'A decorator takes a function and returns a wrapped function to add logging, timing, caching, or auth cleanly. Apply @functools.wraps(fn) so the wrapper preserves __name__ and docstrings.',
        code: 'from functools import wraps\ndef trace(fn):\n    @wraps(fn)\n    def wrapper(*a, **kw):\n        return fn(*a, **kw)\n    return wrapper',
      },
      {
        id: 'py-c5',
        title: 'Generators (yield vs. return) & iterators',
        body: 'Iterators implement __iter__ and __next__. A generator uses yield to suspend its stack frame and produce values lazily one at a time in O(1) memory instead of materializing an entire list.',
        code: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1',
      },
      {
        id: 'py-c6',
        title: 'Reference counting & cyclic GC',
        body: 'CPython tracks how many references point to each object and deallocates it immediately when refcount reaches 0. A generational cyclic garbage collector runs periodically to collect unreachable reference cycles.',
      },
      {
        id: 'py-c7',
        title: 'Global Interpreter Lock (GIL)',
        body: 'The GIL ensures only one thread executes CPython bytecode at a time to protect reference-count mutations. Use threading/asyncio for I/O-bound workloads and multiprocessing (or native extensions) for CPU-bound parallelism.',
      },
      {
        id: 'py-c8',
        title: '__init__ vs. __new__ & Dunder methods',
        body: '__new__(cls, ...) allocates and returns the new instance; __init__(self, ...) initializes its attributes. Dunder methods (__repr__, __eq__, __len__, __getitem__, __enter__) hook custom classes into Python’s syntax.',
      },
      {
        id: 'py-c9',
        title: '@staticmethod vs. @classmethod',
        body: '@classmethod receives the class cls as its first argument—ideal for alternate constructors that respect subclasses. @staticmethod receives neither self nor cls and acts as a namespaced utility function.',
        code: 'class User:\n    @classmethod\n    def from_str(cls, raw): return cls(raw.strip())',
      },
      {
        id: 'py-c10',
        title: 'MRO (Method Resolution Order)',
        body: 'In multiple inheritance, Python computes a deterministic lookup order using C3 linearization, inspectable via Class.__mro__. super() follows this MRO cooperatively rather than blindly calling one parent.',
      },
      {
        id: 'py-c11',
        title: 'Shallow copy vs. deep copy',
        body: 'list.copy(), xs[:], and copy.copy() create a new outer container sharing nested references. copy.deepcopy() recursively clones nested mutable objects.',
      },
      {
        id: 'py-c12',
        title: 'is vs. ==',
        body: '== tests value equality (__eq__); is tests object identity (same memory address). Use is only for singletons like None, True, and False.',
      },
      {
        id: 'py-c13',
        title: 'Context managers (with)',
        body: 'with calls __enter__ on entry and guarantees __exit__ runs on exit—even if an exception is raised—preventing leaked files, locks, and connections.',
      },
      {
        id: 'py-c14',
        title: 'LEGB scope & nonlocal/global',
        body: 'Python resolves names in Local -> Enclosing -> Global -> Built-in order. Rebinding an enclosing closure variable requires nonlocal; rebinding a module variable requires global.',
      },
      {
        id: 'py-c15',
        title: 'Built-in collections complexities',
        body: 'list append/index is O(1) while insert(0) is O(n) (use collections.deque for O(1) popleft). dict and set give average O(1) lookup, and dict preserves insertion order.',
      },
      {
        id: 'py-c16',
        title: 'Dataclasses & type hints',
        body: '@dataclass auto-generates __init__, __repr__, and __eq__. Type annotations improve readability and enable static checking via mypy/pyright.',
      },
    ],
    qa: [
      {
        id: 'py-q1',
        question: 'What is the Global Interpreter Lock (GIL) and how do you work around it?',
        answer: 'The GIL is a mutex in CPython allowing only one thread to execute Python bytecode at once. For I/O-bound tasks, threading or asyncio works well because the GIL releases during I/O. For CPU-bound parallelism, use multiprocessing, ProcessPoolExecutor, or C-extension libraries like NumPy.',
      },
      {
        id: 'py-q2',
        question: 'Why are mutable default arguments a classic Python bug?',
        answer: 'Default argument values are evaluated once when the def statement executes, not on each function call. Writing def f(xs=[]): shares the exact same list across every call. Default to None and create a fresh list inside the function.',
      },
      {
        id: 'py-q3',
        question: 'Explain yield vs. return in Python generators.',
        answer: 'return terminates a function and hands back a single result. yield suspends execution, preserves local variables, and emits one value at a time on demand—letting you stream massive datasets in O(1) memory.',
      },
      {
        id: 'py-q4',
        question: 'How does CPython manage memory (reference counting + GC)?',
        answer: 'Every object maintains a reference count; when it drops to zero, CPython frees it immediately. Because reference cycles (A -> B -> A) never hit zero on their own, a generational cyclic garbage collector periodically detects and frees unreachable cycles.',
      },
      {
        id: 'py-q5',
        question: 'What is the difference between __new__ and __init__?',
        answer: '__new__ is a static constructor method that allocates and returns the raw instance (essential when subclassing immutable types like str/tuple or implementing singletons). __init__ receives that created instance as self to initialize attributes.',
      },
      {
        id: 'py-q6',
        question: 'Compare @staticmethod and @classmethod.',
        answer: '@classmethod receives the class (cls) automatically, so alternate constructors return an instance of the subclass when inherited. @staticmethod receives neither self nor cls and behaves like a plain function grouped inside the class.',
      },
      {
        id: 'py-q7',
        question: 'What is MRO (Method Resolution Order)?',
        answer: 'MRO is the deterministic linearization (C3 algorithm) Python uses to search base classes during attribute lookup and super() calls in multiple inheritance. You can inspect it via ClassName.__mro__.',
      },
      {
        id: 'py-q8',
        question: 'What is the difference between a list and a tuple?',
        answer: 'Lists are mutable, slightly larger in memory, and cannot be dictionary keys. Tuples are immutable, hashable when all elements are hashable, and signal fixed-structure records.',
      },
      {
        id: 'py-q9',
        question: 'How do decorators work and why use @functools.wraps?',
        answer: 'A decorator is a higher-order function that wraps another callable to extend behavior without altering its source. @functools.wraps copies metadata (__name__, __doc__, signature) from the original function onto the wrapper.',
      },
      {
        id: 'py-q10',
        question: 'Explain *args and **kwargs.',
        answer: 'In a function signature, *args packs extra positional arguments into a tuple and **kwargs packs extra keyword arguments into a dict. At a call site, * and ** unpack sequences and dictionaries into arguments.',
      },
      {
        id: 'py-q11',
        question: 'What is the difference between is and ==?',
        answer: '== compares object values via __eq__, while is checks whether two references point to the exact same object in memory. Always write x is None rather than x == None.',
      },
      {
        id: 'py-q12',
        question: 'Compare shallow copy vs. deep copy.',
        answer: 'Shallow copy (copy.copy, list[:]) duplicates only the outer container, so nested mutable objects remain shared. copy.deepcopy recursively clones every nested object so mutations stay isolated.',
      },
      {
        id: 'py-q13',
        question: 'What is the difference between an iterable and an iterator?',
        answer: 'An iterable implements __iter__() and can produce fresh iterators (like list or str). An iterator implements both __iter__() and __next__(), remembers its position, and raises StopIteration when exhausted.',
      },
      {
        id: 'py-q14',
        question: 'When is a generator expression better than a list comprehension?',
        answer: 'When you only iterate once (such as passing into sum(), any(), or max()) or process large data streams—generator expressions compute items lazily with O(1) memory instead of allocating a full list.',
      },
      {
        id: 'py-q15',
        question: 'What is the time complexity of `x in list` vs. `x in set`?',
        answer: 'Membership testing in a list is O(n) linear scan, whereas set and dict use hash tables for average O(1) lookup.',
      },
      {
        id: 'py-q16',
        question: 'How does Python pass arguments to functions?',
        answer: 'Python passes object references by value ("call by object sharing"). Rebinding a parameter locally never affects the caller, while mutating a mutable argument (like list.append) is visible to the caller.',
      },
    ],
  },
  js: {
    concepts: [
      {
        id: 'js-c1',
        title: 'Hoisting, Lexical Scope & var vs. let vs. const',
        body: 'var is function-scoped and hoisted with value undefined. let and const are block-scoped and stay in the Temporal Dead Zone until evaluated. const forbids reassigning the binding (though object properties remain mutable).',
        code: 'const user = { name: "Ada" };\nuser.name = "Grace"; // allowed\n// user = {}; // TypeError',
      },
      {
        id: 'js-c2',
        title: 'Closures',
        body: 'A closure is a function bundled with references to its surrounding lexical environment. It retains access to outer variables even after the outer function has returned, enabling private state, memoization, and debounce.',
        code: 'function counter() {\n  let n = 0;\n  return () => ++n;\n}',
      },
      {
        id: 'js-c3',
        title: 'The this keyword (call, apply, bind)',
        body: 'Regular functions resolve this dynamically from the call site (method receiver, new instance, or explicit call/apply/bind). Arrow functions do not bind their own this—they inherit it lexically from the enclosing scope.',
        code: 'greet.call(user, "Hi");\ngreet.apply(user, ["Hi"]);\nconst bound = greet.bind(user);',
      },
      {
        id: 'js-c4',
        title: 'Event Loop: Call Stack, Microtasks & Callback Queue',
        body: 'JavaScript executes synchronous frames on a single Call Stack. When the stack empties, the Event Loop drains the ENTIRE Microtask Queue (Promise .then/catch, queueMicrotask) before pulling the next Macrotask/Callback (setTimeout, DOM events).',
        code: 'setTimeout(() => console.log("macro"), 0);\nPromise.resolve().then(() => console.log("micro"));\n// Logs: micro, then macro',
      },
      {
        id: 'js-c5',
        title: 'Promises & async/await',
        body: 'Promises represent future values (pending -> fulfilled or rejected) with combinators Promise.all, allSettled, race, and any. async/await layers readable sequential control flow and try/catch over promises.',
        code: 'async function load(url) {\n  const res = await fetch(url);\n  return res.json();\n}',
      },
      {
        id: 'js-c6',
        title: 'Prototypal inheritance',
        body: 'Every object has an internal [[Prototype]] link. Accessing a missing property walks up the prototype chain until found or null. ES6 class syntax is clean sugar over prototype-based inheritance.',
      },
      {
        id: 'js-c7',
        title: 'Shallow copy vs. deep copy',
        body: 'Object spread ({ ...obj }) and Object.assign copy only top-level properties, sharing nested object references. Use structuredClone(obj) for native deep cloning.',
        code: 'const clone = structuredClone(state);',
      },
      {
        id: 'js-c8',
        title: 'Destructuring & spread/rest (...)',
        body: 'Destructuring extracts properties or array items concisely with defaults. Spread expands iterables/objects into new literals; rest gathers remaining items or function arguments.',
        code: 'const { id, ...rest } = user;\nconst merged = [...a, ...b];',
      },
      {
        id: 'js-c9',
        title: '== vs. === & truthy/falsy values',
        body: '=== compares both type and value without coercion; == performs implicit type coercion. Only 8 values are falsy: false, 0, -0, 0n, "", null, undefined, and NaN. Everything else (including [] and {}) is truthy.',
      },
      {
        id: 'js-c10',
        title: 'Higher-order array methods (map, filter, reduce)',
        body: 'map transforms each item into a same-length array; filter keeps matching items; reduce folds an array into a single value or object—all without mutating the source array.',
        code: 'const total = items.filter(x => x.ok).reduce((s, x) => s + x.price, 0);',
      },
      {
        id: 'js-c11',
        title: 'Nullish coalescing (??) & optional chaining (?.)',
        body: '?? falls back only on null or undefined (preserving 0 and ""). ?. safely short-circuits property reads and calls when an intermediate value is nullish.',
        code: 'const port = config?.port ?? 3000;',
      },
      {
        id: 'js-c12',
        title: 'Map & Set vs. plain Objects',
        body: 'Map allows any key type (objects, numbers), tracks .size in O(1), and preserves insertion order without prototype key collisions. Set stores unique values with O(1) lookup.',
      },
      {
        id: 'js-c13',
        title: 'Debounce & throttle',
        body: 'Debounce delays invoking a handler until quiet for N ms (search inputs). Throttle guarantees at most one call per N ms window (scroll/resize handlers).',
      },
      {
        id: 'js-c14',
        title: 'Event bubbling & delegation',
        body: 'DOM events capture down to the target and bubble back up. Delegation attaches a single listener on a parent container and checks event.target.closest() for dynamic child elements.',
      },
      {
        id: 'js-c15',
        title: 'ES Modules (import / export)',
        body: 'ES modules are statically analyzable, run in strict mode by default, execute once per module graph, and enable bundlers to tree-shake unused exports.',
      },
      {
        id: 'js-c16',
        title: 'WeakMap & WeakSet memory hygiene',
        body: 'WeakMap holds weak references to object keys so entries do not prevent V8 garbage collection once the key object is no longer reachable elsewhere.',
      },
    ],
    qa: [
      {
        id: 'js-q1',
        question: 'Explain the Event Loop, Call Stack, Microtask Queue, and Callback Queue.',
        answer: 'Synchronous calls execute on the Call Stack. Once empty, the Event Loop drains all Microtasks (Promise callbacks, queueMicrotask) to completion before running the next Macrotask from the Callback Queue (setTimeout, I/O, UI events).',
      },
      {
        id: 'js-q2',
        question: 'What is a closure and where do you use it in real apps?',
        answer: 'A closure lets an inner function remember variables from its outer lexical scope even after the outer function finishes. Common uses include private module state, debounce/throttle utilities, memoization caches, and event handlers.',
      },
      {
        id: 'js-q3',
        question: 'Compare var, let, and const (including hoisting and TDZ).',
        answer: 'var is function-scoped and hoisted initialized to undefined. let and const are block-scoped and hoisted uninitialized inside the Temporal Dead Zone, throwing ReferenceError if read before declaration. const also prevents reassignment.',
      },
      {
        id: 'js-q4',
        question: 'How do call, apply, and bind differ, and how do arrow functions treat `this`?',
        answer: 'call invokes a function immediately with a given this and comma-separated args; apply takes args as an array; bind returns a new function with this permanently bound. Arrow functions have no own this and inherit it lexically.',
      },
      {
        id: 'js-q5',
        question: 'Why does Promise.resolve().then(...) run before setTimeout(..., 0)?',
        answer: 'Promise callbacks enter the Microtask Queue, while setTimeout enters the Macrotask (Callback) Queue. The Event Loop always empties the entire Microtask Queue before taking the next Macrotask.',
      },
      {
        id: 'js-q6',
        question: 'Explain == vs. === and list JavaScript’s falsy values.',
        answer: '=== checks value and type without coercion; == coerces operands first (leading to quirks like "" == 0). The 8 falsy values are false, 0, -0, 0n, "", null, undefined, and NaN—everything else (including [] and {}) is truthy.',
      },
      {
        id: 'js-q7',
        question: 'How does prototypal inheritance work in JavaScript?',
        answer: 'Every object links to a prototype via [[Prototype]]. Property lookups walk up this chain until a property is found or null is reached. ES6 classes wire up these same prototype chains with cleaner syntax.',
      },
      {
        id: 'js-q8',
        question: 'What is the difference between shallow copy and deep copy?',
        answer: 'Spread ({ ...obj }) or Object.assign only copies top-level keys, so nested objects/arrays still point to the same reference. structuredClone(obj) creates a true deep copy (including Date, Map, Set, and circular references).',
      },
      {
        id: 'js-q9',
        question: 'Compare Promise.all, Promise.allSettled, Promise.race, and Promise.any.',
        answer: 'all resolves when every promise succeeds (rejects fast on first failure); allSettled waits for all and returns each status; race settles with the first settled promise; any resolves with the first fulfilled promise (rejecting only if all fail).',
      },
      {
        id: 'js-q10',
        question: 'How do map, filter, and reduce differ from forEach?',
        answer: 'map, filter, and reduce are pure transforms that return new values/arrays and compose cleanly. forEach returns undefined and is meant only for side effects.',
      },
      {
        id: 'js-q11',
        question: 'Why is `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` a classic trap?',
        answer: 'var shares one function-scoped binding across all iterations, so all callbacks log 3. Switching to let creates a fresh block-scoped binding per iteration, logging 0, 1, 2.',
      },
      {
        id: 'js-q12',
        question: 'What is the difference between || and ?? (nullish coalescing)?',
        answer: '|| falls back for any falsy value (including 0, "", false). ?? falls back ONLY when the left side is null or undefined, making it much safer for numeric counts or flags.',
      },
      {
        id: 'js-q13',
        question: 'How do rest and spread operators (...) differ?',
        answer: 'Spread expands an iterable or object into individual elements/properties (e.g. [...a, ...b]). Rest gathers multiple remaining parameters or destructured properties into an array or object.',
      },
      {
        id: 'js-q14',
        question: 'Why does `typeof null` return "object"?',
        answer: 'It is a historical bug from JavaScript’s first implementation where null shared the all-zero type tag used for objects; it was kept for backward compatibility. Check value === null directly.',
      },
      {
        id: 'js-q15',
        question: 'What is event delegation and why does it help performance?',
        answer: 'Because DOM events bubble upward, you can attach one listener to a parent list instead of hundreds on individual items and inspect event.target.closest("button")—saving memory and working automatically for dynamically added children.',
      },
      {
        id: 'js-q16',
        question: 'How can memory leaks happen in JavaScript despite V8 Garbage Collection?',
        answer: 'Accidental globals, uncleared setInterval timers, forgotten event listeners, detached DOM references held in closures, and unbounded Map caches keep objects reachable from GC roots.',
      },
    ],
  },
};
