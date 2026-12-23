/* Each lesson is real Java. "bench" replaces main in the growth lab: the last method it calls is the one measured, with N as the input size. */
const NODE = `static class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
}
`;
const TREE = `static class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
}
`;
const LESSONS = [
{ id: 'array-access', title: 'Array read and write', time: '1', space: '1', src: `static void swap(int[] a, int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
}

public static void main(String[] args) {
    int[] a = {10, 20, 30, 40, 50};
    swap(a, 1, 3);
    System.out.println(a[1] + " " + a[3]);
}`, bench: 'int[] a = new int[N]; swap(a, 0, N - 1);', ns: [2, 16, 64, 256, 1024],
idea: 'An array is one continuous block of memory. The CPU never searches for a[3]. It calculates the address: start + header + 3 × 4 bytes, and jumps there.',
why: 'The same three lines run whether the array has 5 items or 5 crore. That is what O(1) means: constant, not “fast”.',
mem: 'swap adds one frame with one extra local, temp. The array is not copied. Java passes a copy of the address, so swap changes the caller’s array.',
real: [['PostgreSQL pages', 'A row pointer is a page number plus a slot in a small array inside that page, so an index hit goes straight to the row.'], ['Embeddings on a GPU', 'Vectors sit in one flat block. Finding vector i is only an address calculation.']],
trap: 'O(1) assumes you know the index. Finding a value without its index is still O(n).', practice: ['Concatenation of Array', 'Shuffle the Array'] },

{ id: 'hashmap', title: 'HashMap buckets', time: '1', space: 'n', lab: '1', per: 'per operation', src: `static int lookup(Map<String, Integer> stock, String key) {
    return stock.getOrDefault(key, 0);
}

public static void main(String[] args) {
    Map<String, Integer> stock = new HashMap<>();
    stock.put("ring", 12);
    stock.put("chain", 5);
    stock.put("bangle", 8);
    stock.put("ring", 11);
    System.out.println(lookup(stock, "chain"));
    System.out.println(lookup(stock, "anklet"));
}`, bench: 'Map<String, Integer> stock = new HashMap<>(); for (int i = 0; i < N; i++) stock.put("k" + i, i); lookup(stock, "k1");', ns: [4, 16, 64, 256, 1024],
idea: 'A HashMap turns the key into a number (hashCode), and the number into a bucket index. So a lookup by name becomes an array access by index.',
why: 'One lookup calculates one hash and visits one bucket. The chart measures one lookup in a map that already holds n entries.',
mem: 'A lookup needs no extra heap. The map itself is O(n): a table of 4-byte slots plus about 32 bytes for each entry.',
real: [['Redis', 'The whole keyspace is a hash table. It also resizes a little at a time, so one big resize does not freeze the server.'], ['PostgreSQL hash join', 'The smaller table is loaded into a hash table. Each row of the bigger table then does one lookup.']],
trap: 'O(1) is the average case. If many keys land in one bucket, lookup slows down. Java turns a crowded bucket into a tree, which limits the damage to about O(log n) for comparable keys.', practice: ['Design HashMap', 'Contains Duplicate', 'Valid Anagram'] },

{ id: 'binary-search', title: 'Binary search', time: 'log n', space: '1', src: `static int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

public static void main(String[] args) {
    int[] nums = {3, 8, 12, 19, 25, 31, 44, 57, 63, 70};
    System.out.println(search(nums, 57));
}`, bench: 'int[] nums = new int[N]; for (int i = 0; i < N; i++) nums[i] = i; search(nums, N);', ns: [2, 8, 32, 128, 512, 2048],
idea: 'The data is sorted, so one comparison in the middle tells you which half cannot contain the answer. Throw that half away and repeat.',
why: 'n → n/2 → n/4 → … → 1. The number of halvings is log₂ n. For 100 crore items that is only about 30 rounds.',
mem: 'Only lo, hi and mid, all in one frame. Nothing new on the heap.',
real: [['git bisect', 'Finds the commit that broke the build by testing the middle commit each time. 1,000 commits need about 10 tests.'], ['Kafka', 'A consumer asks for an offset. Kafka binary searches the segment’s small sorted index to find where to start reading.'], ['PostgreSQL B-tree', 'Inside each index page, the right key is found by binary search.']],
trap: '(lo + hi) / 2 can overflow int for huge arrays. lo + (hi − lo) / 2 cannot. The second trap is writing lo = mid, which can loop forever.', practice: ['Binary Search', 'Search in Rotated Sorted Array', 'Koko Eating Bananas'] },

{ id: 'fast-power', title: 'Fast power', time: 'log n', space: '1', src: `static long power(long base, int exp) {
    long result = 1;
    while (exp > 0) {
        if ((exp & 1) == 1) result = result * base;
        base = base * base;
        exp = exp >> 1;
    }
    return result;
}

public static void main(String[] args) {
    System.out.println(power(3, 13));
}`, bench: 'power(1, N);', ns: [1, 3, 15, 63, 255, 1023, 4095],
idea: '3¹³ = 3⁸ × 3⁴ × 3¹, because 13 is 1101 in binary. Square the base each round and multiply only where the bit is 1.',
why: 'exp loses one binary digit every round. A number n has about log₂ n binary digits.',
mem: 'One frame, three locals.',
real: [['RSA in TLS', 'Signing a certificate needs a power with an exponent of about 2,048 bits. Repeated squaring is what makes that possible.'], ['Retry backoff', 'Delays such as 1s, 2s, 4s, 8s use the same doubling idea, so a few retries cover a long outage.']],
trap: 'The result grows very fast. Real problems ask for the answer modulo 1,000,000,007. Take the modulo after every multiplication.', practice: ['Pow(x, n)', 'Super Pow', 'Count Good Numbers'] },

{ id: 'two-sum', title: 'Two Sum with a HashMap', time: 'n', space: 'n', vs: 'two-sum-brute', src: `static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) {
            return new int[]{seen.get(need), i};
        }
        seen.put(nums[i], i);
    }
    return new int[]{};
}

public static void main(String[] args) {
    int[] nums = {2, 11, 15, 7, 20};
    int[] answer = twoSum(nums, 9);
    System.out.println(Arrays.toString(answer));
}`, bench: 'int[] nums = new int[N]; for (int i = 0; i < N; i++) nums[i] = i; twoSum(nums, -5);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'For each number, the partner you need is already known: target − number. Ask a map whether you have seen it, in place of searching again.',
why: 'One pass over n items, with O(1) average map work for each.',
mem: 'The map can hold every number seen so far. You are buying speed with memory, which is the most common trade in software.',
real: [['Payment matching', 'To match bank entries to invoices, index one side by amount or reference, then look each entry up.'], ['Request deduplication', 'An API keeps the idempotency keys it has seen, so a repeated payment request is not charged twice.']],
trap: 'Check the map before you put the current number in. Otherwise a number can pair with itself.', practice: ['Two Sum', 'Subarray Sum Equals K', 'Longest Consecutive Sequence'] },

{ id: 'two-pointers', title: 'Two pointers', time: 'n', space: '1', src: `static int[] pairSum(int[] a, int target) {
    int left = 0, right = a.length - 1;
    while (left < right) {
        int sum = a[left] + a[right];
        if (sum == target) return new int[]{left, right};
        if (sum < target) left++;
        else right--;
    }
    return new int[]{-1, -1};
}

public static void main(String[] args) {
    int[] a = {1, 4, 6, 8, 11, 15, 20};
    System.out.println(Arrays.toString(pairSum(a, 19)));
}`, bench: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; pairSum(a, 10 * N);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'The array is sorted. If the sum is too small, only moving left can raise it. If it is too big, only moving right can lower it. Each move rules out one item for good.',
why: 'left and right only move toward each other, so there are at most n moves in total.',
mem: 'Two ints replace the whole HashMap of Two Sum. Sorted input is what pays for that.',
real: [['Merging sorted files', 'LSM databases such as RocksDB and Cassandra compact sorted files with one pointer in each file.'], ['Merge join', 'When both tables are already sorted by the key, PostgreSQL walks both with one cursor each.']],
trap: 'It only works when moving a pointer changes the answer in a known direction. On unsorted data, that logic is wrong.', practice: ['Two Sum II', '3Sum', 'Container With Most Water'] },

{ id: 'sliding-window', title: 'Sliding window', time: 'n', space: 'n', spaceNote: 'O(k), where k is the number of different characters', src: `static int longestUnique(String s) {
    Map<Character, Integer> last = new HashMap<>();
    int best = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left) {
            left = last.get(c) + 1;
        }
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}

public static void main(String[] args) {
    System.out.println(longestUnique("abcabcbb"));
}`, bench: 'StringBuilder sb = new StringBuilder(); for (int i = 0; i < N; i++) sb.append((char) (200 + i)); longestUnique(sb.toString());', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'Keep a window [left, right] that is always valid. Grow it on the right. When it breaks the rule, move left just far enough to fix it.',
why: 'right visits each character once, and left never goes back. That is at most 2n moves, not n².',
mem: 'The map holds one entry for each different character. In lowercase English text it stops at 26, so it is then O(1).',
real: [['Rate limiting', 'A sliding-window limiter keeps the requests of the last 60 seconds. Old ones leave on the left, new ones enter on the right.'], ['TCP', 'The sender keeps a window of bytes that are sent but not yet acknowledged, and slides it as acknowledgements arrive.'], ['Prometheus', 'rate(requests[5m]) looks at a window of the last five minutes that moves with time.']],
trap: 'In last.get(c) >= left, the second half matters. Without it, a character from before the window can pull left backwards.', practice: ['Longest Substring Without Repeating Characters', 'Minimum Window Substring', 'Permutation in String'] },

{ id: 'prefix-sum', title: 'Prefix sums', time: 'n', space: 'n', src: `static int[] build(int[] a) {
    int[] prefix = new int[a.length + 1];
    for (int i = 0; i < a.length; i++) {
        prefix[i + 1] = prefix[i] + a[i];
    }
    return prefix;
}

static int rangeSum(int[] prefix, int l, int r) {
    return prefix[r + 1] - prefix[l];
}

public static void main(String[] args) {
    int[] sales = {5, 3, 8, 2, 7, 4};
    int[] prefix = build(sales);
    System.out.println(rangeSum(prefix, 1, 3));
    System.out.println(rangeSum(prefix, 2, 5));
}`, bench: 'int[] a = new int[N]; build(a);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'Store running totals once. After that, the sum of any range is one subtraction: total up to r, minus total before l.',
why: 'Building is O(n), once. Every question after that is O(1). Without it, each question would be O(n).',
mem: 'One extra array of n + 1 ints.',
real: [['Prometheus counters', 'A counter only goes up. Requests in the last hour = value now − value an hour ago (plus handling for restarts).'], ['Account statements', 'A running balance means the change between two dates is one subtraction.']],
trap: 'If the original data changes, every later total is wrong. For frequent updates use a Fenwick tree or a segment tree.', practice: ['Range Sum Query', 'Subarray Sum Equals K', 'Product of Array Except Self'] },

{ id: 'kadane', title: 'Kadane’s maximum subarray', time: 'n', space: '1', src: `static int maxSubArray(int[] nums) {
    int best = nums[0], current = nums[0];
    for (int i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
    }
    return best;
}

public static void main(String[] args) {
    int[] nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    System.out.println(maxSubArray(nums));
}`, bench: 'int[] nums = new int[N]; maxSubArray(nums);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'At each item, ask one question: is the running sum helping me, or should I start fresh here? A negative running sum never helps.',
why: 'One pass. The brute force checks every start and end, which is O(n²).',
mem: 'It is dynamic programming where only the last answer matters, so one variable replaces the whole table.',
real: [['CUSUM alerts', 'Monitoring systems detect a slow drift with a running sum that resets when it goes the wrong way. It is a close cousin of Kadane.'], ['Best holding period', 'On daily price changes, the maximum subarray is the best buy and sell window.']],
trap: 'Start best with nums[0], not 0. Otherwise an all-negative array returns 0, which is wrong.', practice: ['Maximum Subarray', 'Maximum Product Subarray', 'Best Time to Buy and Sell Stock'] },

{ id: 'reverse-list', title: 'Reverse a linked list', time: 'n', space: '1', src: NODE + `
static Node reverse(Node head) {
    Node prev = null;
    Node curr = head;
    while (curr != null) {
        Node next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

public static void main(String[] args) {
    Node head = new Node(1);
    head.next = new Node(2);
    head.next.next = new Node(3);
    head.next.next.next = new Node(4);
    head = reverse(head);
    System.out.println(head.val);
}`, bench: 'Node head = new Node(0), t = head; for (int i = 1; i < N; i++) { t.next = new Node(i); t = t.next; } reverse(head);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'The nodes never move in memory. You only change where each “next” reference points. Watch the arrows turn round one at a time.',
why: 'Each node is visited once, with four small steps each.',
mem: 'Three references: prev, curr, next. The recursive version needs n stack frames, so it is O(n) space.',
real: [['Linux kernel', 'Process lists, timers and many wait queues are linked lists, because adding and removing needs no copying.'], ['LRU caches', 'Moving an entry to the front is only a few reference changes.']],
trap: 'Save curr.next before you overwrite it. If you do not, the rest of the list becomes unreachable and the garbage collector takes it.', practice: ['Reverse Linked List', 'Reverse Nodes in k-Group', 'Reorder List'] },

{ id: 'cycle', title: 'Fast and slow pointers', time: 'n', space: '1', src: NODE + `
static boolean hasCycle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}

public static void main(String[] args) {
    Node a = new Node(1), b = new Node(2), c = new Node(3), d = new Node(4);
    a.next = b;
    b.next = c;
    c.next = d;
    d.next = b;
    System.out.println(hasCycle(a));
}`, bench: 'Node head = new Node(0), t = head; for (int i = 1; i < N; i++) { t.next = new Node(i); t = t.next; } t.next = head; hasCycle(head);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'Two runners on a circular track. The faster one gains one step every round, so it must meet the slower one.',
why: 'Once both are in the loop, the gap shrinks by 1 each round. So they meet within one loop length.',
mem: 'Two references. The other approach, a HashSet of visited nodes, costs O(n).',
real: [['Random number testing', 'Cycle detection finds when a pseudo-random generator starts repeating.'], ['Reference loops', 'Python’s garbage collector must find objects that point at each other in a loop, since counting references alone cannot free them. It uses a different algorithm for the same problem.']],
trap: 'slow == fast compares addresses, not values. That is exactly what you want here, but it is a bug when you compare Strings.', practice: ['Linked List Cycle', 'Linked List Cycle II', 'Find the Duplicate Number'] },

{ id: 'valid-parentheses', title: 'Valid parentheses (stack)', time: 'n', space: 'n', src: `static boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (c == '(') stack.push(')');
        else if (c == '[') stack.push(']');
        else if (c == '{') stack.push('}');
        else if (stack.isEmpty() || stack.pop() != c) return false;
    }
    return stack.isEmpty();
}

public static void main(String[] args) {
    System.out.println(isValid("{[()]}"));
    System.out.println(isValid("([)]"));
}`, bench: 'isValid("(".repeat(N));', ns: [16, 32, 64, 128, 256],
idea: 'The bracket opened last must be closed first. Last in, first out is exactly a stack. Pushing the closing bracket you expect keeps the check short.',
why: 'Each character is pushed at most once and popped at most once.',
mem: 'In the worst case, all opening brackets, the stack holds n items.',
real: [['The JVM itself', 'Method calls are a stack. The frames you see in this page are the same idea.'], ['Compilers and JSON parsers', 'They track nested braces and tags with a stack.'], ['Undo', 'The last action is the first one reversed.']],
trap: 'Two easy misses: popping an empty stack, and forgetting the final isEmpty() check for leftovers such as "((".', practice: ['Valid Parentheses', 'Min Stack', 'Decode String'] },

{ id: 'monotonic-stack', title: 'Next warmer day (monotonic stack)', time: 'n', space: 'n', src: `static int[] daysToWait(int[] temp) {
    int[] wait = new int[temp.length];
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < temp.length; i++) {
        while (!stack.isEmpty() && temp[stack.peek()] < temp[i]) {
            int day = stack.pop();
            wait[day] = i - day;
        }
        stack.push(i);
    }
    return wait;
}

public static void main(String[] args) {
    int[] temp = {30, 28, 27, 29, 33, 31};
    System.out.println(Arrays.toString(daysToWait(temp)));
}`, bench: 'int[] t = new int[N]; for (int i = 0; i < N; i++) t[i] = N - i; daysToWait(t);', ns: [16, 32, 64, 128, 256],
idea: 'The stack holds days that are still waiting for a warmer one. A warm day answers all the colder days on top at once.',
why: 'There is a loop inside a loop, yet it is O(n). Every day is pushed once and popped at most once, so the inner loop runs at most n times in total.',
mem: 'If temperatures only fall, all n days wait on the stack.',
real: [['Sliding maximum', 'Dashboards that show the highest value in the last N points use the queue version of this idea.'], ['Stock span', 'How many days in a row was the price lower than today?']],
trap: 'Do not count nested loops and say O(n²). Count how many times each item can be touched in total.', practice: ['Daily Temperatures', 'Next Greater Element I', 'Largest Rectangle in Histogram'] },

{ id: 'tree-depth', title: 'Tree depth with recursion (DFS)', time: 'n', space: 'n', spaceNote: 'O(h), the height: log n if balanced, n if skewed (the chart uses the skewed case)', src: TREE + `
static int depth(Node root) {
    if (root == null) return 0;
    int left = depth(root.left);
    int right = depth(root.right);
    return 1 + Math.max(left, right);
}

public static void main(String[] args) {
    Node root = new Node(8);
    root.left = new Node(4);
    root.right = new Node(12);
    root.left.left = new Node(2);
    root.left.right = new Node(6);
    System.out.println(depth(root));
}`, bench: 'Node root = new Node(0), t = root; for (int i = 1; i < N; i++) { t.left = new Node(i); t = t.left; } depth(root);', ns: [4, 8, 16, 32, 64, 128, 256],
idea: 'Trust the function: if it gives the correct depth for both children, my depth is 1 + the larger one. Watch the call stack to see the tree being walked.',
why: 'Each node is visited once, and each null child once.',
mem: 'No heap memory at all, but the call stack holds one frame for each level. Space on the stack is still space.',
real: [['du and file search', 'The size of a folder is the size of its files plus the size of each subfolder.'], ['React', 'Rendering walks a component tree. React rewrote this walk without deep recursion so that it can pause.']],
trap: 'A skewed tree of about 10,000+ levels can throw StackOverflowError with Java’s default stack. The exact limit depends on frame size and -Xss.', practice: ['Maximum Depth of Binary Tree', 'Diameter of Binary Tree', 'Balanced Binary Tree'] },

{ id: 'bfs', title: 'Shortest path with BFS', time: 'n', space: 'n', timeNote: 'O(V + E): services plus connections', src: `static int hops(Map<Integer, List<Integer>> graph, int from, int to) {
    Queue<Integer> queue = new ArrayDeque<>();
    Map<Integer, Integer> dist = new HashMap<>();
    queue.offer(from);
    dist.put(from, 0);
    while (!queue.isEmpty()) {
        int node = queue.poll();
        if (node == to) return dist.get(node);
        for (int next : graph.get(node)) {
            if (!dist.containsKey(next)) {
                dist.put(next, dist.get(node) + 1);
                queue.offer(next);
            }
        }
    }
    return -1;
}

public static void main(String[] args) {
    Map<Integer, List<Integer>> graph = new HashMap<>();
    graph.put(1, Arrays.asList(2, 3));
    graph.put(2, Arrays.asList(1, 4));
    graph.put(3, Arrays.asList(1, 4));
    graph.put(4, Arrays.asList(2, 3, 5));
    graph.put(5, Arrays.asList(4));
    System.out.println(hops(graph, 1, 5));
}`, bench: 'Map<Integer, List<Integer>> g = new HashMap<>(); for (int i = 0; i < N; i++) { List<Integer> l = new ArrayList<>(); if (i > 0) l.add(i - 1); if (i < N - 1) l.add(i + 1); g.put(i, l); } hops(g, 0, N + 5);', ns: [8, 16, 32, 64, 128, 256],
idea: 'Explore in rings: everything 1 hop away, then 2 hops, then 3. The first time you reach the target is the shortest way.',
why: 'Each node enters the queue once, and each connection is looked at once from each side.',
mem: 'The dist map and the queue can both hold all n nodes.',
real: [['Blast radius', 'When a service fails, BFS over the dependency graph shows what is affected at 1 hop, 2 hops and so on.'], ['Web crawlers', 'Links are followed level by level from a start page.'], ['LinkedIn degrees', '1st, 2nd and 3rd connections are BFS rings.']],
trap: 'Mark a node as seen when you add it to the queue, not when you remove it. Otherwise it is queued many times. BFS also gives the shortest path only when every step costs the same.', practice: ['Number of Islands', 'Rotting Oranges', 'Word Ladder'] },

{ id: 'topo-sort', title: 'Dependency order (topological sort)', time: 'n', space: 'n', timeNote: 'O(V + E)', src: `static List<Integer> order(int n, int[][] deps) {
    List<List<Integer>> graph = new ArrayList<>();
    int[] waiting = new int[n];
    for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
    for (int[] d : deps) {
        graph.get(d[0]).add(d[1]);
        waiting[d[1]]++;
    }
    Queue<Integer> ready = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        if (waiting[i] == 0) ready.offer(i);
    }
    List<Integer> result = new ArrayList<>();
    while (!ready.isEmpty()) {
        int node = ready.poll();
        result.add(node);
        for (int next : graph.get(node)) {
            waiting[next]--;
            if (waiting[next] == 0) ready.offer(next);
        }
    }
    return result.size() == n ? result : new ArrayList<>();
}

public static void main(String[] args) {
    // 0 = VPC, 1 = subnet, 2 = database, 3 = server
    int[][] deps = {{0, 1}, {1, 2}, {1, 3}, {2, 3}};
    System.out.println(order(4, deps));
}`, bench: 'int[][] d = new int[N - 1][2]; for (int i = 0; i < N - 1; i++) { d[i][0] = i; d[i][1] = i + 1; } order(N, d);', ns: [8, 16, 32, 64, 128, 256],
idea: 'Count what each task is waiting for. Start everything that waits for nothing. When a task finishes, reduce the count of whatever depends on it.',
why: 'Every task is queued once and every dependency is counted down once.',
mem: 'The graph, the counters, the queue and the result are each proportional to tasks plus dependencies.',
real: [['Terraform', 'It builds this graph from your resources and creates independent ones in parallel.'], ['CI pipelines and make', 'A job starts when the jobs it needs are finished.'], ['Airflow', 'A DAG is this exact structure.']],
trap: 'If the result is shorter than n, there is a cycle. That is what Terraform reports as “Error: Cycle”.', practice: ['Course Schedule', 'Course Schedule II', 'Alien Dictionary'] },

{ id: 'trie', title: 'Trie (prefix tree)', time: 'n', space: 'n', timeNote: 'O(L), the length of the word, however many words are stored', src: `static class Trie {
    Map<Character, Trie> children = new HashMap<>();
    boolean isWord;

    void insert(String word) {
        Trie node = this;
        for (int i = 0; i < word.length(); i++) {
            char c = word.charAt(i);
            if (!node.children.containsKey(c)) {
                node.children.put(c, new Trie());
            }
            node = node.children.get(c);
        }
        node.isWord = true;
    }

    boolean startsWith(String prefix) {
        Trie node = this;
        for (int i = 0; i < prefix.length(); i++) {
            node = node.children.get(prefix.charAt(i));
            if (node == null) return false;
        }
        return true;
    }
}

public static void main(String[] args) {
    Trie trie = new Trie();
    trie.insert("car");
    trie.insert("cat");
    trie.insert("dog");
    System.out.println(trie.startsWith("ca"));
}`, bench: 'Trie t = new Trie(); t.insert("a".repeat(N));', ns: [4, 8, 16, 32, 64, 128],
idea: 'Words that start the same share the same path. “car” and “cat” share c → a and split only at the last letter.',
why: 'You take one step for each letter. A million stored words do not make it slower.',
mem: 'One node for each letter that is not already shared. Each node carries its own map, so tries use a lot of memory.',
real: [['IP routing', 'The Linux kernel stores IPv4 routes in a compressed trie to find the longest matching prefix.'], ['Autocomplete', 'Every key press walks one level deeper.'], ['API routers', 'Many HTTP routers match URL paths with a radix tree, a compressed trie.']],
trap: 'Without isWord you cannot tell the word “car” from a prefix of “card”.', practice: ['Implement Trie', 'Design Add and Search Words', 'Word Search II'] },

{ id: 'lru', title: 'LRU cache', time: '1', space: 'n', lab: '1', per: 'per operation', src: `static class Node {
    int key, val;
    Node prev, next;
    Node(int key, int val) { this.key = key; this.val = val; }
}

static class LRUCache {
    int capacity;
    Map<Integer, Node> map = new HashMap<>();
    Node head = new Node(0, 0), tail = new Node(0, 0);

    LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    int get(int key) {
        Node node = map.get(key);
        if (node == null) return -1;
        remove(node);
        addFront(node);
        return node.val;
    }

    void put(int key, int val) {
        if (map.containsKey(key)) remove(map.get(key));
        else if (map.size() == capacity) {
            Node oldest = tail.prev;
            remove(oldest);
            map.remove(oldest.key);
        }
        Node node = new Node(key, val);
        addFront(node);
        map.put(key, node);
    }

    void remove(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    void addFront(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
    }
}

public static void main(String[] args) {
    LRUCache cache = new LRUCache(2);
    cache.put(1, 100);
    cache.put(2, 200);
    System.out.println(cache.get(1));
    cache.put(3, 300);
    System.out.println(cache.get(2));
}`, bench: 'LRUCache c = new LRUCache(N); for (int i = 0; i < N; i++) c.put(i, i); c.put(N, 1);', ns: [4, 16, 64, 128, 256],
idea: 'Two structures share the same nodes. The map finds a node instantly. The doubly linked list keeps the order of use, newest at the front.',
why: 'Every get or put does a fixed number of map lookups and reference changes. The chart measures one put into a full cache.',
mem: 'One node and one map entry for each cached item, up to the capacity.',
real: [['Redis eviction', 'allkeys-lru removes the least recently used key when memory is full. Redis samples a few keys in place of a perfect list, to save memory.'], ['Operating system page cache', 'Recently read file pages stay in RAM and cold ones are dropped, using approximate LRU.'], ['LLM serving', 'Prompt-prefix caches such as the one in vLLM evict least recently used blocks.']],
trap: 'The node must store its key. When you evict the oldest node, you need that key to remove it from the map.', practice: ['LRU Cache', 'LFU Cache', 'Design Twitter'] },

{ id: 'fib-memo', title: 'Fibonacci with memo (DP)', time: 'n', space: 'n', vs: 'fib', src: `static int fib(int n, int[] memo) {
    if (n <= 1) return n;
    if (memo[n] != 0) return memo[n];
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
    return memo[n];
}

static int solve(int n) {
    return fib(n, new int[n + 1]);
}

public static void main(String[] args) {
    System.out.println(solve(6));
}`, bench: 'solve(N);', ns: [2, 4, 8, 16, 32, 45],
idea: 'Same recursion as plain Fibonacci, plus one notebook. Before you calculate, check whether the answer is already written down.',
why: 'Each value from 2 to n is calculated only once. The second branch is almost always a quick lookup.',
mem: 'n slots in the memo array, plus a call stack n frames deep.',
real: [['Build caches', 'Turborepo, Bazel and Docker layers skip work when the inputs have not changed.'], ['KV cache in LLMs', 'The keys and values of earlier tokens are stored, so each new token does not recompute the whole prompt.'], ['CDN and React useMemo', 'Store the result, key it by the input.']],
trap: 'Here 0 means “not calculated”. If 0 can be a real answer, fill the memo with −1 first.', practice: ['Climbing Stairs', 'House Robber', 'Coin Change'] },

{ id: 'merge-sort', title: 'Merge sort', time: 'n log n', space: 'n', vs: 'bubble-sort', src: `static void sort(int[] a, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    sort(a, lo, mid);
    sort(a, mid, hi);
    merge(a, lo, mid, hi);
}

static void merge(int[] a, int lo, int mid, int hi) {
    int[] temp = new int[hi - lo];
    int i = lo, j = mid, k = 0;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) temp[k++] = a[i++];
        else temp[k++] = a[j++];
    }
    while (i < mid) temp[k++] = a[i++];
    while (j < hi) temp[k++] = a[j++];
    for (int x = 0; x < temp.length; x++) a[lo + x] = temp[x];
}

public static void main(String[] args) {
    int[] a = {38, 27, 43, 3, 9, 82};
    sort(a, 0, a.length);
    System.out.println(Arrays.toString(a));
}`, bench: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = (i * 37) % 101; sort(a, 0, N);', ns: [16, 64, 128, 256, 512, 1024, 2048],
idea: 'Two sorted halves are easy to merge: keep taking the smaller front item. So split until the pieces have size 1, then merge back up.',
why: 'There are log₂ n levels of splitting, and each level moves all n items once: n × log n.',
mem: 'The final merge needs a temp array of n items. Earlier temp arrays become garbage, so they do not add up. The stack is only log n deep.',
real: [['Java itself', 'Collections.sort uses TimSort, which is merge sort that takes advantage of parts that are already sorted.'], ['Sorting data bigger than RAM', 'PostgreSQL sorts chunks, writes them to disk and merges them. In EXPLAIN it shows as “external merge”.']],
trap: 'Use <= when you compare. With < equal items swap their order, and the sort is no longer stable.', practice: ['Sort an Array', 'Merge Sorted Array', 'Sort List'] },

{ id: 'top-k', title: 'Top K with a heap', time: 'n', space: '1', timeNote: 'O(n log k). With k fixed at 3, that grows in a straight line with n', spaceNote: 'O(k)', src: `static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}

public static void main(String[] args) {
    int[] nums = {7, 2, 9, 4, 11, 5};
    System.out.println(kthLargest(nums, 3));
}`, bench: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; kthLargest(a, 3);', ns: [8, 16, 32, 64, 128, 256],
idea: 'Keep only the best k items, in a min-heap. The root is the weakest of them, so it is the first to go when a better one arrives.',
why: 'n items, and each may cost one insert and one removal in a heap of size k. Both are log k.',
mem: 'The heap never holds more than k + 1 items, even if n is 10 crore. That is why it works on streams.',
real: [['Kubernetes scheduler', 'Pods waiting to be placed sit in a priority queue, so the highest priority pod is scheduled first.'], ['ORDER BY … LIMIT 10', 'PostgreSQL shows “top-N heapsort” in EXPLAIN. It keeps 10 rows, not the whole table.'], ['Vector search', 'Finding the k nearest embeddings keeps the best k in a heap.']],
trap: 'For the k largest you need a min-heap, not a max-heap. The root must be the one you are ready to throw away.', practice: ['Kth Largest Element in an Array', 'Top K Frequent Elements', 'Merge k Sorted Lists'] },

{ id: 'two-sum-brute', title: 'Two Sum, brute force', time: 'n²', space: '1', vs: 'two-sum', src: `static int[] twoSum(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == target) {
                return new int[]{i, j};
            }
        }
    }
    return new int[]{};
}

public static void main(String[] args) {
    int[] nums = {2, 11, 15, 7, 20};
    System.out.println(Arrays.toString(twoSum(nums, 27)));
}`, bench: 'int[] nums = new int[N]; twoSum(nums, 5);', ns: [4, 8, 16, 32, 64, 96],
idea: 'Try every pair. It is correct and it is the right first step: write it, then ask which work is repeated.',
why: 'Pairs = n(n − 1)/2. Double the input and the work becomes four times bigger.',
mem: 'Only i and j. It is slow, but it uses no extra memory.',
real: [['The N+1 query problem', 'A loop that runs one query per row, or a .find() inside a .map(), is this same shape. It works with 50 rows in testing and fails with 50,000 in production.'], ['Small inputs', 'For very small n, simple loops can beat a HashMap, because memory is read in order.']],
trap: 'Start j at i + 1. Starting at 0 checks each pair twice and pairs items with themselves.', practice: ['Two Sum', 'Contains Duplicate II'] },

{ id: 'bubble-sort', title: 'Bubble sort', time: 'n²', space: '1', vs: 'merge-sort', src: `static void sort(int[] a) {
    for (int end = a.length - 1; end > 0; end--) {
        boolean swapped = false;
        for (int j = 0; j < end; j++) {
            if (a[j] > a[j + 1]) {
                int temp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) return;
    }
}

public static void main(String[] args) {
    int[] a = {5, 1, 4, 2, 8};
    sort(a);
    System.out.println(Arrays.toString(a));
}`, bench: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = N - i; sort(a);', ns: [4, 8, 16, 32, 64, 96],
idea: 'Swap neighbours that are in the wrong order. After each pass, the largest remaining item has reached the end.',
why: 'n passes of up to n comparisons. On sorted input, the swapped flag stops it after one pass: best case O(n).',
mem: 'It sorts in place with one temp variable.',
real: [['Teaching only', 'Nobody uses bubble sort in production. Its value is in showing what O(n²) feels like.'], ['Its useful cousin', 'Insertion sort is also O(n²), and real libraries use it for small pieces, because it is quick when n is tiny.']],
trap: 'Best, average and worst case are different questions. Always say which one you mean.', practice: ['Sort Colors', 'Move Zeroes'] },

{ id: 'lcs', title: 'Longest common subsequence (2D DP)', time: 'n²', space: 'n²', timeNote: 'O(n × m). The chart uses two texts of the same length', src: `static int lcs(String a, String b) {
    int[][] dp = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[a.length()][b.length()];
}

public static void main(String[] args) {
    System.out.println(lcs("AGCT", "GACT"));
}`, bench: 'String s = "a".repeat(N); lcs(s, s);', ns: [4, 8, 16, 32, 48, 64],
idea: 'dp[i][j] is the answer for the first i letters of a and the first j letters of b. Each cell needs only three neighbours that are already filled.',
why: 'The table has n × m cells, and each one takes constant work.',
mem: 'The whole table. A row only needs the row above it, so two rows are enough if you want just the length: O(m).',
real: [['git diff', 'A diff keeps the longest common lines and shows the rest as added or removed. Git’s default is Myers’ algorithm, a faster way to solve the same problem.'], ['Spell check', 'Edit distance uses almost the same table.'], ['DNA comparison', 'Sequence alignment extends this table with scores.']],
trap: 'The table has one extra row and column for the empty string. That is why the code reads charAt(i − 1), not charAt(i).', practice: ['Longest Common Subsequence', 'Edit Distance', 'Unique Paths'] },

{ id: 'fib', title: 'Fibonacci, plain recursion', time: '2ⁿ', space: 'n', vs: 'fib-memo', timeNote: 'O(2ⁿ) is the usual upper bound. The exact growth is about 1.618ⁿ', src: `static int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

public static void main(String[] args) {
    System.out.println(fib(5));
}`, bench: 'fib(N);', ns: [4, 6, 8, 10, 12, 14, 16],
idea: 'Each call makes two more calls. Step through and count how many times fib(2) starts again from zero.',
why: 'The calls form a tree that nearly doubles at each level. fib(50) would need about 4,000 crore calls.',
mem: 'Only O(n), not O(2ⁿ). The stack holds one path of the tree at a time, because each branch is popped before the next begins.',
real: [['Retry storms', 'If each of 5 service layers retries 3 times, one failure can become 3⁵ = 243 calls at the bottom. That is why retry budgets exist.'], ['Exponential blowup', 'Badly written regular expressions can hang a server in the same way (ReDoS).']],
trap: 'Time counts all calls ever made. Space counts only the calls alive at the same moment. They are not the same number.', practice: ['Fibonacci Number', 'Climbing Stairs'] },

{ id: 'subsets', title: 'All subsets (backtracking)', time: '2ⁿ', space: '2ⁿ', timeNote: 'O(n × 2ⁿ), since each subset is also copied', spaceNote: 'O(n × 2ⁿ) for the output. The working stack is only O(n)', src: `static void explore(int[] nums, int i, List<Integer> path, List<List<Integer>> result) {
    if (i == nums.length) {
        result.add(new ArrayList<>(path));
        return;
    }
    path.add(nums[i]);
    explore(nums, i + 1, path, result);
    path.remove(path.size() - 1);
    explore(nums, i + 1, path, result);
}

static List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    explore(nums, 0, new ArrayList<>(), result);
    return result;
}

public static void main(String[] args) {
    System.out.println(subsets(new int[]{1, 2, 3}));
}`, bench: 'int[] a = new int[N]; subsets(a);', ns: [2, 4, 6, 8, 10],
idea: 'For each item there are two choices: take it, or leave it. Make a choice, explore, then undo it. The undo is what “backtracking” means.',
why: '2 choices for n items gives 2 × 2 × … = 2ⁿ endings. The answer itself has 2ⁿ subsets, so nothing can be faster.',
mem: 'The one path list is shared by all calls. The copies in result are what fill the heap.',
real: [['Feature flags', '10 on/off flags already give 1,024 combinations. That is why nobody tests all of them.'], ['Package managers', 'Finding a set of versions that work together is a search over combinations, made practical by pruning.']],
trap: 'result.add(path) without the copy stores the same reference 2ⁿ times, and every entry ends up empty. Edit the code, try it, and watch the references.', practice: ['Subsets', 'Combination Sum', 'Letter Combinations of a Phone Number'] },

{ id: 'permutations', title: 'All permutations', time: 'n!', space: 'n!', timeNote: 'O(n × n!)', spaceNote: 'O(n × n!) for the output. The working stack is only O(n)', src: `static void permute(int[] a, int start, List<String> result) {
    if (start == a.length) {
        result.add(Arrays.toString(a));
        return;
    }
    for (int i = start; i < a.length; i++) {
        swap(a, start, i);
        permute(a, start + 1, result);
        swap(a, start, i);
    }
}

static void swap(int[] a, int i, int j) {
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
}

public static void main(String[] args) {
    List<String> result = new ArrayList<>();
    permute(new int[]{1, 2, 3}, 0, result);
    System.out.println(result);
}`, bench: 'List<String> r = new ArrayList<>(); permute(new int[N], 0, r);', ns: [2, 3, 4, 5, 6, 7],
idea: 'Fix the first position with each item in turn, then arrange the rest in the same way. Swap back afterwards so the next try starts clean.',
why: 'n choices, then n − 1, then n − 2: n! in total. 10 items give about 36 lakh orders, and 15 items give more than a lakh crore.',
mem: 'The array is reused through swaps. The results list is what grows.',
real: [['Delivery routes', 'The best order for visiting n shops is a permutation problem. Real systems use heuristics, because checking all orders is impossible.'], ['Database join order', 'PostgreSQL searches join orders with DP, and switches to a genetic search at 12 or more tables by default.']],
trap: 'If n in the problem is at most about 10, the setter expects backtracking. If n is 10⁵, you need O(n) or O(n log n). Read the constraints first.', practice: ['Permutations', 'Next Permutation', 'N-Queens'] },
];
if (typeof module !== 'undefined') module.exports = { LESSONS };
