/* Roadmap problems. P(id, title, time, space, LeetCode slug, code, bench, [idea, why, memory, trap], real, options) */
const LIST = `static class Node {
    int val;
    Node next;
    Node(int val) { this.val = val; }
    Node(int val, Node next) { this.val = val; this.next = next; }
}

`, BT = `static class Node {
    int val;
    Node left, right;
    Node(int val) { this.val = val; }
    Node(int val, Node left, Node right) { this.val = val; this.left = left; this.right = right; }
}

`;
const MAIN = b => `\n\npublic static void main(String[] args) {\n${b.trim().split('\n').map(l => '    ' + l).join('\n')}\n}`;
const P = (id, title, time, space, lc, src, main, bench, t, real, o = {}) => LESSONS.push({ id, title, time, space, lc, src: src.trim() + MAIN(main), bench, idea: t[0], why: t[1], mem: t[2], trap: t[3], real: [real], ns: [8, 16, 32, 64, 128, 256], ...o });
const CHAIN = 'Node head = null; for (int i = N; i > 0; i--) head = new Node(i, head); ', SKEW = 'Node root = new Node(N); Node t = root; for (int i = N - 1; i > 0; i--) { t.left = new Node(i); t = t.left; } ';
const NS2 = [4, 8, 16, 32, 48, 64];

/* ---- 1. Arrays and hashing ---- */
P('contains-duplicate', 'Contains Duplicate', 'n', 'n', 'contains-duplicate', `
static boolean hasDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (seen.contains(x)) return true;
        seen.add(x);
    }
    return false;
}`, `System.out.println(hasDuplicate(new int[]{4, 7, 1, 9, 7}));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; hasDuplicate(a);',
['Keep a set of what you have seen. Before adding a number, ask whether it is already there.', 'One pass, with an O(1) average lookup for each number.', 'If all numbers are different, the set ends up holding all n of them.', 'Sorting first also works and uses less extra memory, but costs O(n log n). Say both options in an interview.'],
['Webhook handling', 'Payment providers may send the same event twice. The receiver remembers event ids and ignores repeats.']);
P('valid-anagram', 'Valid Anagram', 'n', '1', 'valid-anagram', `
static boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;
        count[t.charAt(i) - 'a']--;
    }
    for (int c : count) {
        if (c != 0) return false;
    }
    return true;
}`, `System.out.println(isAnagram("silent", "listen"));`, 'String s = "a".repeat(N); isAnagram(s, s);',
['Two words are anagrams when every letter appears equally often. Add for one word, subtract for the other, and everything must return to zero.', 'One pass over the letters, plus a fixed pass over 26 counters.', 'Always 26 ints, whatever the word length. That is O(1).', 'c − ‘a’ only works for lowercase English. For any other text, use a HashMap.'],
['Letter statistics', 'Compression tools such as Huffman coding start with this same frequency count.']);
P('group-anagrams', 'Group Anagrams', 'n', 'n', 'group-anagrams', `
static List<List<String>> group(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        char[] letters = w.toCharArray();
        Arrays.sort(letters);
        String key = new String(letters);
        if (!groups.containsKey(key)) groups.put(key, new ArrayList<>());
        groups.get(key).add(w);
    }
    return new ArrayList<>(groups.values());
}`, `System.out.println(group(new String[]{"eat", "tea", "tan", "ate", "nat"}));`, 'String[] w = new String[N]; for (int i = 0; i < N; i++) w[i] = "tea"; group(w);',
['Anagrams become identical once their letters are sorted. Use the sorted word as the map key.', 'Each of the n words is sorted once, and then stored with O(1) average map work.', 'All words are stored in the groups, plus one key per group.', 'A char[] cannot be the key: arrays are compared by address. Convert it to a String first.'],
['SQL GROUP BY', 'A hash aggregate in PostgreSQL does exactly this: calculate a key, find its bucket, add the row.'], { timeNote: 'O(n × k log k), where k is the word length. The chart keeps k fixed' });
P('top-k-frequent', 'Top K Frequent Elements', 'n', 'n', 'top-k-frequent-elements', `
static int[] topK(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.put(x, count.getOrDefault(x, 0) + 1);
    List<List<Integer>> byCount = new ArrayList<>();
    for (int i = 0; i <= nums.length; i++) byCount.add(new ArrayList<>());
    for (int x : count.keySet()) byCount.get(count.get(x)).add(x);
    int[] result = new int[k];
    int filled = 0;
    for (int c = nums.length; c > 0 && filled < k; c--) {
        for (int x : byCount.get(c)) {
            if (filled < k) result[filled++] = x;
        }
    }
    return result;
}`, `System.out.println(Arrays.toString(topK(new int[]{5, 3, 5, 8, 3, 5}, 2)));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; topK(a, 1);',
['A number can appear at most n times. So use the count itself as an index: list 3 holds everything that appeared 3 times. Then read from the back.', 'Count, place and read back are each one pass. No sorting is needed.', 'The map and the lists hold up to n numbers.', 'A heap of size k gives O(n log k) and is also a good answer. It is better when the data arrives as a stream.'],
['Trending lists', 'Most viewed products or most common errors in a log are top K frequency questions.']);
P('encode-decode', 'Encode and Decode Strings', 'n', 'n', 'encode-and-decode-strings', `
static String encode(List<String> words) {
    StringBuilder out = new StringBuilder();
    for (String w : words) {
        out.append(w.length()).append('#').append(w);
    }
    return out.toString();
}

static List<String> decode(String s) {
    List<String> words = new ArrayList<>();
    int i = 0;
    while (i < s.length()) {
        int hash = s.indexOf("#", i);
        int length = Integer.parseInt(s.substring(i, hash));
        words.add(s.substring(hash + 1, hash + 1 + length));
        i = hash + 1 + length;
    }
    return words;
}`, `String text = encode(Arrays.asList("hi", "a#b", ""));
System.out.println(text);
System.out.println(decode(text));`, 'List<String> w = new ArrayList<>(); for (int i = 0; i < N; i++) w.add("ab"); encode(w);',
['Write the length before each word. The reader then knows exactly how many characters to take, whatever they contain.', 'Each character is written once and read once. The chart measures encode.', 'The encoded text is as long as the input plus a few characters per word.', 'A separator alone fails, because the words may contain that separator.'],
['Network protocols', 'Redis’s RESP format and HTTP’s Content-Length both send the size first, for this same reason.']);
P('product-except-self', 'Product of Array Except Self', 'n', '1', 'product-of-array-except-self', `
static int[] products(int[] nums) {
    int n = nums.length;
    int[] result = new int[n];
    int left = 1;
    for (int i = 0; i < n; i++) {
        result[i] = left;
        left = left * nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        result[i] = result[i] * right;
        right = right * nums[i];
    }
    return result;
}`, `System.out.println(Arrays.toString(products(new int[]{2, 3, 4, 5})));`, 'int[] a = new int[N]; products(a);',
['The answer at i is everything on its left times everything on its right. One pass carries the left product, a second pass carries the right product.', 'Two separate passes: n + n is still O(n).', 'Only left and right are extra. The output array is usually not counted, but the chart does count it, so it shows a rising line.', 'Dividing the total product breaks when the array contains 0.'],
['Running totals from both ends', 'Reports that show “everything before” and “everything after” each row use the same two passes.'], { lab: 'n', spaceNote: 'O(1) without the output array' });
P('valid-sudoku', 'Valid Sudoku', '1', '1', 'valid-sudoku', `
static boolean isValid(String[] board) {
    int[] rows = new int[9], cols = new int[9], boxes = new int[9];
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            char ch = board[r].charAt(c);
            if (ch == '.') continue;
            int bit = 1 << (ch - '1');
            int b = r / 3 * 3 + c / 3;
            if ((rows[r] & bit) != 0 || (cols[c] & bit) != 0 || (boxes[b] & bit) != 0) return false;
            rows[r] |= bit;
            cols[c] |= bit;
            boxes[b] |= bit;
        }
    }
    return true;
}`, `String[] board = {"53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1",
    "7...2...6", ".6....28.", "...419..5", "....8..79"};
System.out.println(isValid(board));`, 'String[] b = new String[9]; for (int i = 0; i < 9; i++) b[i] = "........."; isValid(b);',
['Each digit must be new in its row, its column and its 3 × 3 box. Nine digits fit in nine bits of one int, so one int can remember a whole row.', 'The board always has 81 cells, so the work never grows. For a general n × n board it is O(n²).', 'Three arrays of nine ints.', 'The box number is r / 3 × 3 + c / 3. Integer division is what makes it work.'],
['Permission flags', 'Linux file permissions such as rwx are bits in one number, checked with the same & operator.'], { ns: [1, 2, 4, 8, 16] });
P('longest-consecutive', 'Longest Consecutive Sequence', 'n', 'n', 'longest-consecutive-sequence', `
static int longest(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (set.contains(x - 1)) continue;
        int length = 1;
        while (set.contains(x + length)) length++;
        best = Math.max(best, length);
    }
    return best;
}`, `System.out.println(longest(new int[]{100, 4, 200, 1, 3, 2}));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; longest(a);',
['Only start counting at the beginning of a run, which is a number whose left neighbour is missing.', 'The while loop runs only from the start of a run, so each number is counted once in total, even with nested loops.', 'The set holds up to n numbers.', 'Without the x − 1 check, every number starts its own count and the time becomes O(n²).'],
['Gap detection', 'Finding the longest unbroken streak of invoice numbers or login days.']);

/* ---- 2. Two pointers and sliding window ---- */
P('valid-palindrome', 'Valid Palindrome', 'n', '1', 'valid-palindrome', `
static boolean isPalindrome(String s) {
    int left = 0, right = s.length() - 1;
    while (left < right) {
        char a = Character.toLowerCase(s.charAt(left));
        char b = Character.toLowerCase(s.charAt(right));
        if (!Character.isLetterOrDigit(a)) left++;
        else if (!Character.isLetterOrDigit(b)) right--;
        else if (a != b) return false;
        else {
            left++;
            right--;
        }
    }
    return true;
}`, `System.out.println(isPalindrome("Nurses, run!"));`, 'isPalindrome("a".repeat(N));',
['Compare the outer letters and move inwards. Skip anything that is not a letter or digit.', 'Every round moves at least one pointer, and they start n apart.', 'Two ints. Building a cleaned, reversed copy would cost O(n).', 'Move only one pointer when skipping. Moving both can jump over a real letter.'],
['DNA analysis', 'Many enzymes cut DNA at sites that read the same in both directions on the two strands.']);
P('three-sum', '3Sum', 'n²', '1', '3sum', `
static List<List<Integer>> threeSum(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> result = new ArrayList<>();
    for (int i = 0; i < a.length - 2; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int left = i + 1, right = a.length - 1;
        while (left < right) {
            int sum = a[i] + a[left] + a[right];
            if (sum < 0) left++;
            else if (sum > 0) right--;
            else {
                result.add(Arrays.asList(a[i], a[left], a[right]));
                left++;
                while (left < right && a[left] == a[left - 1]) left++;
            }
        }
    }
    return result;
}`, `System.out.println(threeSum(new int[]{-1, 0, 1, 2, -1, -4}));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i + 1; threeSum(a);',
['Sort, fix one number, and the rest is Two Sum II on the remaining part.', 'The two-pointer scan is O(n) and it runs once for each fixed number. Sorting is smaller than that.', 'Only pointers, apart from the output and what the sort uses.', 'Duplicates. Skip equal values for the fixed number and for left, or the same triple appears twice.'],
['Reducing a problem', 'Fixing one variable to turn a hard problem into a known one is a standard engineering move.'], { ns: NS2 });
P('container-water', 'Container With Most Water', 'n', '1', 'container-with-most-water', `
static int maxArea(int[] height) {
    int left = 0, right = height.length - 1, best = 0;
    while (left < right) {
        int area = (right - left) * Math.min(height[left], height[right]);
        best = Math.max(best, area);
        if (height[left] < height[right]) left++;
        else right--;
    }
    return best;
}`, `System.out.println(maxArea(new int[]{1, 8, 6, 2, 5, 4, 8, 3, 7}));`, 'int[] a = new int[N]; maxArea(a);',
['Start as wide as possible. The shorter wall limits the water, so moving the taller wall can never help. Move the shorter one.', 'One pointer moves each round, so at most n − 1 rounds.', 'Three ints.', 'Be ready to explain why the move is safe: with the same short wall, every narrower container is smaller.'],
['Bottleneck thinking', 'A system is only as fast as its slowest part, so improving any other part is wasted effort.']);
P('trapping-rain', 'Trapping Rain Water', 'n', '1', 'trapping-rain-water', `
static int trap(int[] h) {
    int left = 0, right = h.length - 1;
    int maxLeft = 0, maxRight = 0, water = 0;
    while (left < right) {
        if (h[left] < h[right]) {
            maxLeft = Math.max(maxLeft, h[left]);
            water += maxLeft - h[left];
            left++;
        } else {
            maxRight = Math.max(maxRight, h[right]);
            water += maxRight - h[right];
            right--;
        }
    }
    return water;
}`, `System.out.println(trap(new int[]{4, 2, 0, 3, 2, 5}));`, 'int[] a = new int[N]; trap(a);',
['Water above a bar depends on the lower of the tallest walls on each side. The side with the lower bar already knows its limit, so it can be settled now.', 'Each bar is settled once.', 'Four ints. The version with two helper arrays is easier to find, but costs O(n) space.', 'Update the maximum before adding water, or the result can go negative.'],
['Terrain analysis', 'Flood models compute how much water a low area holds before it overflows its lowest rim, in two dimensions.']);
P('best-time-stock', 'Best Time to Buy and Sell Stock', 'n', '1', 'best-time-to-buy-and-sell-stock', `
static int maxProfit(int[] prices) {
    int cheapest = prices[0], best = 0;
    for (int price : prices) {
        cheapest = Math.min(cheapest, price);
        best = Math.max(best, price - cheapest);
    }
    return best;
}`, `System.out.println(maxProfit(new int[]{7, 1, 5, 3, 6, 4}));`, 'int[] a = new int[N]; maxProfit(a);',
['If I sell today, the best buy was the cheapest day so far. Remember only that.', 'One pass.', 'Two ints replace the whole price history.', 'You cannot take max − min of the array: the lowest price may come after the highest.'],
['Streaming metrics', 'The largest rise since the lowest point can be tracked live, without storing the stream.']);
P('char-replacement', 'Longest Repeating Character Replacement', 'n', '1', 'longest-repeating-character-replacement', `
static int longest(String s, int k) {
    int[] count = new int[26];
    int left = 0, most = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        int c = s.charAt(right) - 'A';
        count[c]++;
        most = Math.max(most, count[c]);
        while (right - left + 1 - most > k) {
            count[s.charAt(left) - 'A']--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`, `System.out.println(longest("AABABBA", 1));`, 'longest("A".repeat(N), 1);',
['A window is valid when its length minus its most common letter is at most k. Those leftovers are the letters you would replace.', 'left and right each move at most n times.', '26 counters.', 'most is never lowered when left moves. That is fine: a longer answer needs a bigger most, so an old value cannot create a wrong best.'],
['Error budgets', 'The longest period with at most k failed checks is the same window: grow until the budget is broken, then shrink.']);
P('permutation-in-string', 'Permutation in String', 'n', '1', 'permutation-in-string', `
static boolean contains(String p, String s) {
    if (p.length() > s.length()) return false;
    int[] need = new int[26], have = new int[26];
    for (int i = 0; i < p.length(); i++) need[p.charAt(i) - 'a']++;
    for (int i = 0; i < s.length(); i++) {
        have[s.charAt(i) - 'a']++;
        if (i >= p.length()) have[s.charAt(i - p.length()) - 'a']--;
        if (Arrays.equals(need, have)) return true;
    }
    return false;
}`, `System.out.println(contains("ab", "eidbao"));`, 'contains("ab", "c".repeat(N));',
['A permutation has the same letter counts. Slide a window of fixed size: one letter enters, one leaves.', 'n steps, each comparing 26 counters. 26 is a constant.', 'Two arrays of 26.', 'This window has a fixed size, so there is no while loop. Do not mix it with the shrinking type.'],
['Rolling checks', 'rsync updates a rolling checksum in the same way: add the new byte, remove the old one.']);
P('min-window', 'Minimum Window Substring', 'n', '1', 'minimum-window-substring', `
static String minWindow(String s, String t) {
    int[] need = new int[128];
    for (int i = 0; i < t.length(); i++) need[t.charAt(i)]++;
    int missing = t.length(), left = 0, start = 0, best = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        char in = s.charAt(right);
        if (need[in] > 0) missing--;
        need[in]--;
        while (missing == 0) {
            if (right - left + 1 < best) {
                best = right - left + 1;
                start = left;
            }
            char out = s.charAt(left);
            need[out]++;
            if (need[out] > 0) missing++;
            left++;
        }
    }
    return best == Integer.MAX_VALUE ? "" : s.substring(start, start + best);
}`, `System.out.println(minWindow("ADOBECODEBANC", "ABC"));`, 'minWindow("A".repeat(N), "A");',
['Grow until the window contains everything. Then shrink from the left while it still does, and record the smallest.', 'Each character enters once and leaves at most once.', 'One array of 128 counters.', 'Here you shrink while the window is valid. In “longest” problems you shrink while it is invalid.'],
['Search snippets', 'A search engine shows the shortest piece of a page that contains all your search words.']);

/* ---- 3. Stack and binary search ---- */
P('min-stack', 'Min Stack', '1', 'n', 'min-stack', `
static class MinStack {
    Deque<Integer> values = new ArrayDeque<>();
    Deque<Integer> mins = new ArrayDeque<>();

    void push(int x) {
        values.push(x);
        if (mins.isEmpty()) mins.push(x);
        else mins.push(Math.min(x, mins.peek()));
    }

    void pop() {
        values.pop();
        mins.pop();
    }

    int getMin() {
        return mins.peek();
    }
}`, `MinStack s = new MinStack();
s.push(5);
s.push(2);
s.push(8);
System.out.println(s.getMin());
s.pop();
s.pop();
System.out.println(s.getMin());`, 'MinStack s = new MinStack(); for (int i = 0; i < N; i++) s.push(i); s.getMin();',
['Next to every value, store the minimum at that moment. When the value is popped, the old minimum is waiting underneath.', 'Every operation is a fixed number of stack operations.', 'A second stack of the same height.', 'One min variable is not enough: after popping the minimum, you cannot know the previous one.'],
['Database savepoints', 'Each savepoint keeps what is needed to return to the state before it.'], { per: 'per operation', lab: '1' });
P('rpn', 'Evaluate Reverse Polish Notation', 'n', 'n', 'evaluate-reverse-polish-notation', `
static int evaluate(String[] tokens) {
    Deque<Integer> stack = new ArrayDeque<>();
    for (String t : tokens) {
        if (!"+-*/".contains(t)) {
            stack.push(Integer.parseInt(t));
            continue;
        }
        int b = stack.pop();
        int a = stack.pop();
        if (t.equals("+")) stack.push(a + b);
        else if (t.equals("-")) stack.push(a - b);
        else if (t.equals("*")) stack.push(a * b);
        else stack.push(a / b);
    }
    return stack.pop();
}`, `System.out.println(evaluate(new String[]{"4", "13", "5", "/", "+"}));`, 'String[] t = new String[N]; for (int i = 0; i < N; i++) t[i] = "1"; evaluate(t);',
['Numbers wait on the stack. An operator takes the last two and puts its result back.', 'Each token is handled once.', 'If all numbers come first, the stack holds about n values.', 'The first pop is the right-hand side. For − and / the order matters.'],
['The JVM', 'Java bytecode works this way: iload, iload, iadd push two ints and replace them with their sum.'], { ns: [16, 32, 64, 128, 256] });
P('car-fleet', 'Car Fleet', 'n log n', 'n', 'car-fleet', `
static int fleets(int target, int[] position, int[] speed) {
    int n = position.length;
    int[][] cars = new int[n][];
    for (int i = 0; i < n; i++) cars[i] = new int[]{position[i], speed[i]};
    Arrays.sort(cars, (a, b) -> b[0] - a[0]);
    int fleets = 0;
    double slowest = 0;
    for (int[] car : cars) {
        double time = (double) (target - car[0]) / car[1];
        if (time > slowest) {
            fleets++;
            slowest = time;
        }
    }
    return fleets;
}`, `System.out.println(fleets(12, new int[]{10, 8, 0, 5, 3}, new int[]{2, 4, 1, 1, 3}));`, 'int[] p = new int[N], s = new int[N]; for (int i = 0; i < N; i++) { p[i] = (i * 37) % 257; s[i] = 1; } fleets(1000, p, s);',
['Start from the car nearest the target. A car behind that would arrive earlier gets stuck and joins the fleet. One that needs longer starts a new fleet.', 'Sorting costs O(n log n). The scan after it is O(n).', 'The array of pairs.', 'Use double for the time. Integer division makes different arrival times look equal.'],
['Head-of-line blocking', 'In one queue, a slow request holds up faster ones behind it. HTTP/1.1 connections suffer from this.']);
P('search-matrix', 'Search a 2D Matrix', 'log n', '1', 'search-a-2d-matrix', `
static boolean search(int[][] m, int target) {
    int cols = m[0].length;
    int lo = 0, hi = m.length * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int value = m[mid / cols][mid % cols];
        if (value == target) return true;
        if (value < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`, `int[][] m = {{1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60}};
System.out.println(search(m, 16));`, 'int[][] m = new int[N][4]; search(m, 5);',
['Read the rows one after another and it is a single sorted array. Position p is at row p / cols, column p % cols.', 'Ordinary binary search over rows × cols items.', 'Three ints.', 'Divide by the number of columns, not rows.'],
['Image and tensor memory', 'A 2D image is stored as one long row of bytes. The same / and % convert between the two views.'], { ns: [2, 8, 32, 128, 512], timeNote: 'O(log(rows × cols))' });
P('koko', 'Koko Eating Bananas', 'n', '1', 'koko-eating-bananas', `
static int minSpeed(int[] piles, int hours) {
    int lo = 1, hi = 1;
    for (int p : piles) hi = Math.max(hi, p);
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int needed = 0;
        for (int p : piles) needed += (p + mid - 1) / mid;
        if (needed <= hours) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`, `System.out.println(minSpeed(new int[]{3, 6, 7, 11}, 8));`, 'int[] p = new int[N]; for (int i = 0; i < N; i++) p[i] = 16; minSpeed(p, N);',
['Search the answer, not the array. If speed 5 works, 6 also works, so the answers look like no, no, yes, yes. Find the first yes.', 'Each guess costs O(n), and there are log(largest pile) guesses.', 'A few ints.', '(p + mid − 1) / mid rounds up. Also use lo < hi with hi = mid here, so the answer is never thrown away.'],
['Capacity planning', 'The smallest number of servers that keeps latency under the limit is found by testing guesses in this way.'], { timeNote: 'O(n log m), where m is the largest pile. The chart keeps m fixed' });
P('find-min-rotated', 'Find Minimum in Rotated Sorted Array', 'log n', '1', 'find-minimum-in-rotated-sorted-array', `
static int findMin(int[] nums) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[lo];
}`, `System.out.println(findMin(new int[]{15, 18, 22, 2, 6, 9, 12}));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; findMin(a);',
['Compare the middle with the right end. If the middle is bigger, the drop is to its right. Otherwise the minimum is at the middle or to its left.', 'Half of the range disappears each round.', 'Three ints.', 'Compare with nums[hi], not nums[lo]. Comparing with the left end fails when the array is not rotated.'],
['Circular log buffers', 'A full ring buffer is a rotated sorted array of timestamps. This finds the oldest entry.'], { ns: [2, 8, 32, 128, 512, 2048] });
P('search-rotated', 'Search in Rotated Sorted Array', 'log n', '1', 'search-in-rotated-sorted-array', `
static int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`, `System.out.println(search(new int[]{15, 18, 22, 2, 6, 9, 12}, 6));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; search(a, N);',
['At least one half is always properly sorted. Check whether the target lies inside that half. If not, it must be in the other.', 'Still one halving per round.', 'Three ints.', 'nums[lo] <= nums[mid] needs the equals sign. When two items remain, lo and mid are the same.'],
['Finding a time in a ring buffer', 'Searching for a timestamp in a circular log, without unrolling it first.'], { ns: [2, 8, 32, 128, 512, 2048] });
P('time-map', 'Time Based Key-Value Store', 'log n', '1', 'time-based-key-value-store', `
static class TimeMap {
    Map<String, List<Integer>> times = new HashMap<>();
    Map<String, List<String>> values = new HashMap<>();

    void set(String key, String value, int time) {
        if (!times.containsKey(key)) {
            times.put(key, new ArrayList<>());
            values.put(key, new ArrayList<>());
        }
        times.get(key).add(time);
        values.get(key).add(value);
    }

    String get(String key, int time) {
        if (!times.containsKey(key)) return "";
        List<Integer> t = times.get(key);
        int lo = 0, hi = t.size() - 1, found = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (t.get(mid) <= time) {
                found = mid;
                lo = mid + 1;
            } else hi = mid - 1;
        }
        return found == -1 ? "" : values.get(key).get(found);
    }
}`, `TimeMap m = new TimeMap();
m.set("price", "5400", 1);
m.set("price", "5650", 4);
m.set("price", "5700", 9);
System.out.println(m.get("price", 6));`, 'TimeMap m = new TimeMap(); for (int i = 0; i < N; i++) m.set("k", "v", i); m.get("k", N);',
['Times are added in increasing order, so each list is already sorted. Binary search for the last time that is not after the question.', 'set is O(1). get is one binary search, which is what the chart measures.', 'A get uses a few ints. The store itself keeps every version, which is O(n).', 'Do not return when you find a time that is small enough. Save it and keep looking to the right.'],
['Versioned data', 'PostgreSQL’s MVCC and S3 versioning also answer “what was the value at that time?”.'], { per: 'per get', ns: [2, 8, 32, 128, 512] });

/* ---- 4. Linked list ---- */
P('merge-two-lists', 'Merge Two Sorted Lists', 'n', '1', 'merge-two-sorted-lists', LIST + `
static Node merge(Node a, Node b) {
    Node dummy = new Node(0);
    Node tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}`, `Node a = new Node(1, new Node(4, new Node(6)));
Node b = new Node(2, new Node(3));
Node m = merge(a, b);
while (m != null) {
    System.out.print(m.val + " ");
    m = m.next;
}`, CHAIN + 'Node b = null; for (int i = N; i > 0; i--) b = new Node(i, b); merge(head, b);',
['Take the smaller front node each time and attach it to the tail. No node is copied, only next references change.', 'Each round attaches one node.', 'One dummy node, whatever the size.', 'Without the dummy node you need special code for the first item. It is worth using in most list problems.'],
['LSM databases', 'RocksDB and Cassandra merge sorted files with this step during compaction.']);
P('reorder-list', 'Reorder List', 'n', '1', 'reorder-list', LIST + `
static void reorder(Node head) {
    Node slow = head, fast = head.next;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    Node second = slow.next, prev = null;
    slow.next = null;
    while (second != null) {
        Node next = second.next;
        second.next = prev;
        prev = second;
        second = next;
    }
    Node first = head;
    while (prev != null) {
        Node a = first.next, b = prev.next;
        first.next = prev;
        prev.next = a;
        first = a;
        prev = b;
    }
}`, `Node head = new Node(1, new Node(2, new Node(3, new Node(4, new Node(5)))));
reorder(head);
while (head != null) {
    System.out.print(head.val + " ");
    head = head.next;
}`, CHAIN + 'reorder(head);',
['Three small problems you already know: find the middle, reverse the second half, then merge the two halves one by one.', 'Three passes, each at most n.', 'Only references.', 'Set slow.next = null before reversing. Otherwise the two halves stay joined and make a loop.'],
['Composing simple steps', 'Large pipelines are built from small steps that are each easy to test.']);
P('remove-nth', 'Remove Nth Node From End', 'n', '1', 'remove-nth-node-from-end-of-list', LIST + `
static Node removeNth(Node head, int n) {
    Node dummy = new Node(0, head);
    Node fast = dummy, slow = dummy;
    for (int i = 0; i <= n; i++) fast = fast.next;
    while (fast != null) {
        fast = fast.next;
        slow = slow.next;
    }
    slow.next = slow.next.next;
    return dummy.next;
}`, `Node head = new Node(1, new Node(2, new Node(3, new Node(4, new Node(5)))));
head = removeNth(head, 2);
while (head != null) {
    System.out.print(head.val + " ");
    head = head.next;
}`, CHAIN + 'removeNth(head, 1);',
['Keep two pointers n + 1 apart. When the front one falls off the end, the back one is just before the node to remove.', 'One pass.', 'A dummy node and two references.', 'The dummy matters when the node to remove is the head itself. After the step, watch the removed node become garbage.'],
['Reading the end of a stream', 'tail -n 5 also keeps a fixed distance behind the reader, because it cannot know the end in advance.']);
P('copy-random-list', 'Copy List with Random Pointer', 'n', 'n', 'copy-list-with-random-pointer', `
static class Node {
    int val;
    Node next, random;
    Node(int val) { this.val = val; }
}

static Node copy(Node head) {
    Map<Node, Node> copies = new HashMap<>();
    Node cur = head;
    while (cur != null) {
        copies.put(cur, new Node(cur.val));
        cur = cur.next;
    }
    cur = head;
    while (cur != null) {
        Node c = copies.get(cur);
        c.next = copies.get(cur.next);
        c.random = copies.get(cur.random);
        cur = cur.next;
    }
    return copies.get(head);
}`, `Node a = new Node(7), b = new Node(3), c = new Node(9);
a.next = b;
b.next = c;
b.random = a;
c.random = c;
Node copied = copy(a);
System.out.println(copied.next.random.val + " " + (copied != a));`, 'Node head = new Node(0), t = head; for (int i = 1; i < N; i++) { t.next = new Node(i); t = t.next; } copy(head);',
['First make all the copies and remember which copy belongs to which original. Then connect them, when every target already exists.', 'Two passes with O(1) average map lookups.', 'The map holds n entries. The copies are the output.', 'copies.get(null) returns null in a HashMap, so the ends of the list need no special case.'],
['Deep copy', 'structuredClone in JavaScript keeps the same kind of map, so shared and circular references survive the copy.']);
P('add-two-numbers', 'Add Two Numbers', 'n', 'n', 'add-two-numbers', LIST + `
static Node add(Node a, Node b) {
    Node dummy = new Node(0), tail = dummy;
    int carry = 0;
    while (a != null || b != null || carry > 0) {
        int sum = carry;
        if (a != null) {
            sum += a.val;
            a = a.next;
        }
        if (b != null) {
            sum += b.val;
            b = b.next;
        }
        carry = sum / 10;
        tail.next = new Node(sum % 10);
        tail = tail.next;
    }
    return dummy.next;
}`, `Node r = add(new Node(2, new Node(4, new Node(3))), new Node(5, new Node(6, new Node(9))));
while (r != null) {
    System.out.print(r.val + " ");
    r = r.next;
}`, CHAIN + 'add(head, null);',
['School addition: add two digits, write one down, carry the rest. The digits are stored in reverse, so you start at the correct end.', 'One round for each digit, plus one if a carry remains.', 'The result list has up to n + 1 nodes.', 'Keep carry in the loop condition. Otherwise 5 + 5 gives 0 in place of 10.'],
['BigInteger', 'Java’s BigInteger adds numbers of any size like this, with 32 bits per “digit”.']);
P('find-duplicate', 'Find the Duplicate Number', 'n', '1', 'find-the-duplicate-number', `
static int findDuplicate(int[] nums) {
    int slow = nums[0], fast = nums[nums[0]];
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[nums[fast]];
    }
    slow = 0;
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}`, `System.out.println(findDuplicate(new int[]{1, 3, 4, 2, 2}));`, 'int[] a = new int[N + 1]; for (int i = 0; i < N; i++) a[i] = i + 1; a[N] = 1; findDuplicate(a);',
['Read each value as “go to this index”. Two positions with the same value point to the same place, so the path enters a loop exactly at the duplicate.', 'Both phases are at most n steps.', 'Two ints, and the array is not changed.', 'A HashSet is simpler. This version matters only when the problem forbids extra space and changes to the array.'],
['Hidden linked lists', 'File systems such as FAT store a file as “next block number” values in an array: the same structure.']);
P('merge-k-lists', 'Merge K Sorted Lists', 'n', '1', 'merge-k-sorted-lists', LIST + `
static Node mergeAll(Node[] lists) {
    PriorityQueue<Node> heap = new PriorityQueue<>((a, b) -> a.val - b.val);
    for (Node head : lists) {
        if (head != null) heap.offer(head);
    }
    Node dummy = new Node(0), tail = dummy;
    while (!heap.isEmpty()) {
        Node smallest = heap.poll();
        tail.next = smallest;
        tail = smallest;
        if (smallest.next != null) heap.offer(smallest.next);
    }
    return dummy.next;
}`, `Node[] lists = {new Node(1, new Node(5)), new Node(2, new Node(4)), new Node(3)};
Node m = mergeAll(lists);
while (m != null) {
    System.out.print(m.val + " ");
    m = m.next;
}`, CHAIN + 'Node b = null; for (int i = N; i > 0; i--) b = new Node(i, b); mergeAll(new Node[]{head, b});',
['Only the front node of each list can be the smallest. Keep those k nodes in a heap.', 'Each of the n nodes goes into the heap once and out once, at log k each.', 'The heap holds one node per list: O(k). The nodes are reused.', 'Do not put all nodes in the heap at the start. That uses O(n) memory and wastes the fact that the lists are sorted.'],
['Merging log files', 'Combining sorted logs from many servers into one timeline. External sort in databases does the same.'], { timeNote: 'O(n log k) for n nodes in k lists. The chart keeps k = 2', spaceNote: 'O(k)' });

/* ---- 5. Trees ---- */
P('invert-tree', 'Invert Binary Tree', 'n', 'n', 'invert-binary-tree', BT + `
static Node invert(Node root) {
    if (root == null) return null;
    Node left = invert(root.left);
    Node right = invert(root.right);
    root.left = right;
    root.right = left;
    return root;
}`, `Node root = new Node(4, new Node(2, new Node(1), new Node(3)), new Node(7));
invert(root);
System.out.println(root.left.val + " " + root.right.val);`, SKEW + 'invert(root);',
['Invert both children, then swap them. Trust the function for the smaller trees.', 'Every node is visited once.', 'One frame per level: O(h). The chart uses a skewed tree, where h = n.', 'Save both results before assigning. Writing root.left first and then reading it gives the wrong subtree.'],
['Right-to-left layouts', 'Flipping a user interface for Arabic or Hebrew mirrors a tree of components.'], { spaceNote: 'O(h), the height' });
P('diameter', 'Diameter of Binary Tree', 'n', 'n', 'diameter-of-binary-tree', BT + `
static int best;

static int height(Node node) {
    if (node == null) return 0;
    int left = height(node.left);
    int right = height(node.right);
    best = Math.max(best, left + right);
    return 1 + Math.max(left, right);
}

static int diameter(Node root) {
    best = 0;
    height(root);
    return best;
}`, `Node root = new Node(1, new Node(2, new Node(4), new Node(5)), new Node(3));
System.out.println(diameter(root));`, SKEW + 'diameter(root);',
['The longest path through a node is left height + right height. While calculating heights, note the best sum seen.', 'Heights and answer come from the same single walk.', 'O(h) stack frames.', 'The function returns one thing (height) and records another (diameter). Mixing them up is the usual bug.'],
['Network diameter', 'The longest route between two machines limits how fast news can reach the whole network.'], { spaceNote: 'O(h), the height' });
P('balanced-tree', 'Balanced Binary Tree', 'n', 'n', 'balanced-binary-tree', BT + `
static int check(Node node) {
    if (node == null) return 0;
    int left = check(node.left);
    if (left == -1) return -1;
    int right = check(node.right);
    if (right == -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}

static boolean isBalanced(Node root) {
    return check(root) != -1;
}`, `Node root = new Node(1, new Node(2, new Node(3, new Node(4), null), null), new Node(5));
System.out.println(isBalanced(root));`, SKEW + 'isBalanced(root);',
['Return the height, or −1 as a signal for “already broken”. The signal travels straight up.', 'Each node is checked once. Calling a separate height() at every node would be O(n²) on a skewed tree.', 'O(h) stack frames.', 'Every node must be balanced, not only the root.'],
['Database indexes', 'B-trees keep themselves balanced, so every lookup needs the same small number of page reads.'], { spaceNote: 'O(h), the height' });
P('subtree', 'Same Tree and Subtree of Another Tree', 'n²', 'n', 'subtree-of-another-tree', BT + `
static boolean same(Node a, Node b) {
    if (a == null || b == null) return a == b;
    return a.val == b.val && same(a.left, b.left) && same(a.right, b.right);
}

static boolean isSubtree(Node root, Node sub) {
    if (root == null) return false;
    if (same(root, sub)) return true;
    return isSubtree(root.left, sub) || isSubtree(root.right, sub);
}`, `Node root = new Node(3, new Node(4, new Node(1), new Node(2)), new Node(5));
Node sub = new Node(4, new Node(1), new Node(2));
System.out.println(isSubtree(root, sub));`, 'Node root = new Node(1), t = root; for (int i = 1; i < 2 * N; i++) { t.left = new Node(1); t = t.left; } Node sub = new Node(1), u = sub; for (int i = 1; i < N; i++) { u.left = new Node(1); u = u.left; } u.left = new Node(2); isSubtree(root, sub);',
['same() compares two trees node by node. isSubtree() tries same() at every node of the big tree.', 'In the worst case, nearly all of sub is compared again at every node: n × m.', 'The stack is as deep as the tree.', 'Handle null first. a == b is true only when both are null.'],
['Comparing trees', 'React compares the old and new element trees. Git compares folder trees, and skips equal ones by comparing hashes.'], { ns: [4, 8, 16, 32, 48, 64], timeNote: 'O(n × m), the sizes of the two trees', spaceNote: 'O(h), the height' });
P('lca-bst', 'Lowest Common Ancestor of a BST', 'n', '1', 'lowest-common-ancestor-of-a-binary-search-tree', BT + `
static Node lca(Node root, int p, int q) {
    Node node = root;
    while (node != null) {
        if (p < node.val && q < node.val) node = node.left;
        else if (p > node.val && q > node.val) node = node.right;
        else return node;
    }
    return null;
}`, `Node root = new Node(6, new Node(2, new Node(0), new Node(4)), new Node(8, new Node(7), new Node(9)));
System.out.println(lca(root, 0, 4).val);`, SKEW + 'lca(root, 0, 1);',
['Walk down while both values are on the same side. The first node that separates them is the answer.', 'One step per level. The chart uses a skewed tree, where the height is n. In a balanced tree it is log n.', 'One reference.', 'This works only for a search tree. In an ordinary binary tree you must search both sides.'],
['git merge-base', 'Finding the last common commit of two branches is the same question on a graph.'], { timeNote: 'O(h): log n if balanced, n if skewed' });
P('level-order', 'Level Order Traversal', 'n', 'n', 'binary-tree-level-order-traversal', BT + `
static List<List<Integer>> levels(Node root) {
    List<List<Integer>> result = new ArrayList<>();
    Queue<Node> queue = new ArrayDeque<>();
    if (root != null) queue.offer(root);
    while (!queue.isEmpty()) {
        List<Integer> level = new ArrayList<>();
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            Node node = queue.poll();
            level.add(node.val);
            if (node.left != null) queue.offer(node.left);
            if (node.right != null) queue.offer(node.right);
        }
        result.add(level);
    }
    return result;
}`, `Node root = new Node(3, new Node(9), new Node(20, new Node(15), new Node(7)));
System.out.println(levels(root));`, SKEW + 'levels(root);',
['At the start of each round, the queue holds exactly one level. Note its size, and take out only that many.', 'Every node enters and leaves the queue once.', 'The widest level can hold about n/2 nodes, and the output holds all n.', 'Store queue.size() before the loop. It changes while you add the children.'],
['Organisation charts', 'Printing a company level by level, or loading a folder tree one depth at a time.']);
P('right-side-view', 'Binary Tree Right Side View', 'n', 'n', 'binary-tree-right-side-view', BT + `
static void visit(Node node, int depth, List<Integer> view) {
    if (node == null) return;
    if (depth == view.size()) view.add(node.val);
    visit(node.right, depth + 1, view);
    visit(node.left, depth + 1, view);
}

static List<Integer> rightView(Node root) {
    List<Integer> view = new ArrayList<>();
    visit(root, 0, view);
    return view;
}`, `Node root = new Node(1, new Node(2, null, new Node(5)), new Node(3));
System.out.println(rightView(root));`, SKEW + 'rightView(root);',
['Visit right before left. The first node you meet at a new depth is the one visible from the right.', 'Every node is visited once.', 'O(h) for both the stack and the answer.', 'Following only right children is wrong. A deeper left branch can be visible below a short right one.'],
['Depth equals list size', 'Using the size of the result as “levels done so far” removes the need for a separate visited array.'], { spaceNote: 'O(h), the height' });
P('validate-bst', 'Validate Binary Search Tree', 'n', 'n', 'validate-binary-search-tree', BT + `
static boolean valid(Node node, long low, long high) {
    if (node == null) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
}`, `Node root = new Node(5, new Node(2), new Node(8, new Node(4), new Node(9)));
System.out.println(valid(root, Long.MIN_VALUE, Long.MAX_VALUE));`, SKEW + 'valid(root, Long.MIN_VALUE, Long.MAX_VALUE);',
['Every node has an allowed range, passed down by its ancestors. Going left lowers the upper limit, going right raises the lower limit.', 'Each node is checked once.', 'O(h) stack frames, each with its own range.', 'Checking only the direct children is wrong. In the example, 4 is a fine left child of 8, but it is on the wrong side of 5.'],
['Integrity checks', 'PostgreSQL’s amcheck extension verifies that the keys in a B-tree index are in the right order.'], { spaceNote: 'O(h), the height' });
P('kth-smallest-bst', 'Kth Smallest in a BST (iterative DFS)', 'n', 'n', 'kth-smallest-element-in-a-bst', BT + `
static int kthSmallest(Node root, int k) {
    Deque<Node> stack = new ArrayDeque<>();
    Node node = root;
    while (node != null || !stack.isEmpty()) {
        while (node != null) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop();
        k--;
        if (k == 0) return node.val;
        node = node.right;
    }
    return -1;
}`, `Node root = new Node(5, new Node(3, new Node(2), new Node(4)), new Node(6));
System.out.println(kthSmallest(root, 3));`, SKEW + 'kthSmallest(root, N);',
['In-order traversal of a search tree gives sorted values. Stop at the kth. Here you manage the stack yourself, doing what the call stack does in recursion.', 'Go down once, then take k steps: O(h + k).', 'The stack holds one path: O(h).', 'After popping a node, move to its right child. Forgetting this skips whole subtrees.'],
['Index scans', 'ORDER BY … LIMIT k on an indexed column walks the B-tree in order and stops after k rows.'], { spaceNote: 'O(h), the height' });
P('build-tree', 'Construct Tree from Preorder and Inorder', 'n', 'n', 'construct-binary-tree-from-preorder-and-inorder-traversal', BT + `
static int next;

static Node build(int[] preorder, Map<Integer, Integer> where, int lo, int hi) {
    if (lo > hi) return null;
    Node root = new Node(preorder[next++]);
    int mid = where.get(root.val);
    root.left = build(preorder, where, lo, mid - 1);
    root.right = build(preorder, where, mid + 1, hi);
    return root;
}

static Node buildTree(int[] preorder, int[] inorder) {
    next = 0;
    Map<Integer, Integer> where = new HashMap<>();
    for (int i = 0; i < inorder.length; i++) where.put(inorder[i], i);
    return build(preorder, where, 0, inorder.length - 1);
}`, `Node root = buildTree(new int[]{3, 9, 20, 15, 7}, new int[]{9, 3, 15, 20, 7});
System.out.println(root.val + " " + root.right.left.val);`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; buildTree(a, a);',
['Preorder tells you the root first. Inorder tells you what is on its left and right. Repeat for each side.', 'Each node is created once, and the map finds its position in O(1).', 'The map, the call stack and the tree itself.', 'Build left before right, because preorder lists the whole left side first.'],
['Saving and loading trees', 'Parsers and serializers rebuild a tree from a flat list in the same recursive way.']);

/* ---- 6. Heap and backtracking ---- */
P('min-heap', 'Write your own MinHeap', 'log n', '1', null, `
static class MinHeap {
    int[] a = new int[1024];
    int size = 0;

    void push(int x) {
        int i = size++;
        a[i] = x;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    int pop() {
        int top = a[0];
        a[0] = a[--size];
        int i = 0;
        while (true) {
            int small = i, left = 2 * i + 1, right = 2 * i + 2;
            if (left < size && a[left] < a[small]) small = left;
            if (right < size && a[right] < a[small]) small = right;
            if (small == i) return top;
            swap(i, small);
            i = small;
        }
    }

    void swap(int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }
}`, `MinHeap h = new MinHeap();
h.push(5);
h.push(3);
h.push(8);
h.push(1);
System.out.println(h.pop() + " " + h.pop());`, 'MinHeap h = new MinHeap(); for (int i = 0; i < N; i++) h.push(i); h.pop();',
['A heap is a tree stored in an array. The children of i are at 2i + 1 and 2i + 2, and its parent is at (i − 1) / 2. No references are needed.', 'push climbs and pop sinks along one path. The tree has log₂ n levels. The chart measures one pop.', 'Nothing extra per operation.', 'In pop, compare both children and swap with the smaller one. Swapping with any smaller child can break the order.'],
['Timers', 'Go’s runtime keeps timers in a heap, so the next one to fire is always at the root.'], { per: 'per operation', ns: [3, 7, 15, 31, 63, 127, 255, 511] });
P('kth-stream', 'Kth Largest Element in a Stream', '1', '1', 'kth-largest-element-in-a-stream', `
static class KthLargest {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    int k;

    KthLargest(int k) { this.k = k; }

    int add(int x) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
        return heap.peek();
    }
}`, `KthLargest top = new KthLargest(3);
int[] stream = {4, 5, 8, 2, 10, 9};
for (int x : stream) System.out.print(top.add(x) + " ");`, 'KthLargest t = new KthLargest(3); for (int i = 0; i < N; i++) t.add(i); t.add(N);',
['Keep the k largest values in a min-heap. The smallest of them, at the root, is the kth largest overall.', 'One add costs O(log k). It does not depend on how much of the stream has passed.', 'k values, even for an endless stream.', 'While fewer than k values have arrived, the root is not yet the kth largest. In the example, the first two outputs are only partial.'],
['Live leaderboards', 'The score needed to enter the top 100 is the root of such a heap.'], { per: 'per add', timeNote: 'O(log k) per add. The chart keeps k = 3', spaceNote: 'O(k)' });
P('last-stone', 'Last Stone Weight', 'n log n', 'n', 'last-stone-weight', `
static int lastStone(int[] stones) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
    for (int s : stones) heap.offer(s);
    while (heap.size() > 1) {
        int a = heap.poll();
        int b = heap.poll();
        if (a != b) heap.offer(a - b);
    }
    return heap.isEmpty() ? 0 : heap.peek();
}`, `System.out.println(lastStone(new int[]{2, 7, 4, 1, 8, 1}));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i + 1; lastStone(a);',
['You repeatedly need the two largest values while the set keeps changing. That is what a max-heap is for.', 'At most n rounds, each with a few O(log n) heap operations.', 'The heap holds all stones.', 'Sorting once is not enough, because the leftover stone must be placed back in order.'],
['Job scheduling', 'Always take the most urgent job, then put its remaining part back in the queue.'], { ns: [8, 16, 32, 64, 128, 256] });
P('k-closest', 'K Closest Points to Origin', 'n', '1', 'k-closest-points-to-origin', `
static int[][] closest(int[][] points, int k) {
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> dist(b) - dist(a));
    for (int[] p : points) {
        heap.offer(p);
        if (heap.size() > k) heap.poll();
    }
    int[][] result = new int[k][];
    for (int i = 0; i < k; i++) result[i] = heap.poll();
    return result;
}

static int dist(int[] p) {
    return p[0] * p[0] + p[1] * p[1];
}`, `int[][] points = {{1, 3}, {-2, 2}, {5, 1}, {0, 1}};
System.out.println(Arrays.deepToString(closest(points, 2)));`, 'int[][] p = new int[N][2]; for (int i = 0; i < N; i++) p[i][0] = N - i; closest(p, 2);',
['Keep the k best in a max-heap. The root is the farthest of them, so it leaves when something nearer arrives.', 'n inserts into a heap of size k: O(n log k).', 'k points.', 'No square root is needed. If a² < b² then a < b, for distances.'],
['Vector search', 'RAG systems look for the k nearest embeddings to a question. The exact version is this algorithm.'], { timeNote: 'O(n log k). The chart keeps k = 2', spaceNote: 'O(k)' });
P('task-scheduler', 'Task Scheduler', 'n', '1', 'task-scheduler', `
static int leastTime(char[] tasks, int gap) {
    int[] count = new int[26];
    int most = 0, tied = 0;
    for (char t : tasks) {
        int c = ++count[t - 'A'];
        if (c > most) {
            most = c;
            tied = 1;
        } else if (c == most) tied++;
    }
    int frame = (most - 1) * (gap + 1) + tied;
    return Math.max(frame, tasks.length);
}`, `System.out.println(leastTime("AAABBC".toCharArray(), 2));`, 'char[] t = new char[N]; Arrays.fill(t, (char) 65); leastTime(t, 2);',
['The most frequent task sets the frame: A _ _ A _ _ A. All other tasks fill the gaps. If there are too many to fit, no idle time is needed.', 'One pass to count.', '26 counters.', 'Do not forget the max with tasks.length. With many different tasks, the formula alone is too small.'],
['Rate limits', 'Calling an API that needs a pause between calls to the same customer is this problem.']);
P('median-stream', 'Find Median from Data Stream', 'log n', '1', 'find-median-from-data-stream', `
static class MedianFinder {
    PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    PriorityQueue<Integer> high = new PriorityQueue<>();

    void add(int x) {
        low.offer(x);
        high.offer(low.poll());
        if (high.size() > low.size()) low.offer(high.poll());
    }

    double median() {
        if (low.size() > high.size()) return low.peek();
        return (low.peek() + high.peek()) / 2.0;
    }
}`, `MedianFinder m = new MedianFinder();
m.add(5);
m.add(2);
m.add(9);
System.out.println(m.median());
m.add(4);
System.out.println(m.median());`, 'MedianFinder m = new MedianFinder(); for (int i = 0; i < N; i++) m.add(i); m.add(N);',
['Keep the smaller half in a max-heap and the larger half in a min-heap. The middle is always at the two roots.', 'An add is a few heap operations of O(log n). Reading the median is O(1).', 'An add needs nothing extra. The two heaps together store all n numbers.', 'Pass every new number through both heaps. That keeps the halves correct without any if-else on its value.'],
['Latency p50', 'Dashboards show the median response time. At large scale they use approximate sketches, because storing every value costs too much.'], { per: 'per add', ns: [3, 7, 15, 31, 63, 127, 255], fit: 1 });
P('combination-sum', 'Combination Sum', '2ⁿ', 'n', 'combination-sum', `
static void explore(int[] nums, int start, int left, List<Integer> path, List<List<Integer>> result) {
    if (left == 0) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int i = start; i < nums.length; i++) {
        if (nums[i] > left) continue;
        path.add(nums[i]);
        explore(nums, i, left - nums[i], path, result);
        path.remove(path.size() - 1);
    }
}

static List<List<Integer>> combinationSum(int[] nums, int target) {
    List<List<Integer>> result = new ArrayList<>();
    explore(nums, 0, target, new ArrayList<>(), result);
    return result;
}`, `System.out.println(combinationSum(new int[]{2, 3, 5}, 8));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i + 1; combinationSum(a, N);',
['Choose a number, explore with the rest, then un-choose it. Passing i, not i + 1, allows the same number again.', 'The number of combinations grows exponentially in general. The chart measures one family of inputs, so its curve may look gentler.', 'The path and the stack are at most target / smallest deep. The results come on top of that.', 'Always continue from start, never from 0. Otherwise [2, 3] and [3, 2] are both reported.'],
['Making change', 'Listing every way to pay an amount with given notes.'], { big: 'kᵗ', timeNote: 'About O(kᵗ) at worst, for k numbers and t = target / smallest number', spaceNote: 'O(t) without the output', ns: [4, 6, 8, 10, 12, 14, 16], fit: 1 });
P('word-search', 'Word Search', 'n', '1', 'word-search', `
static boolean find(char[][] b, String word, int r, int c, int i) {
    if (i == word.length()) return true;
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != word.charAt(i)) return false;
    char saved = b[r][c];
    b[r][c] = '#';
    boolean ok = find(b, word, r + 1, c, i + 1) || find(b, word, r - 1, c, i + 1)
        || find(b, word, r, c + 1, i + 1) || find(b, word, r, c - 1, i + 1);
    b[r][c] = saved;
    return ok;
}

static boolean exist(char[][] b, String word) {
    for (int r = 0; r < b.length; r++) {
        for (int c = 0; c < b[0].length; c++) {
            if (find(b, word, r, c, 0)) return true;
        }
    }
    return false;
}`, `char[][] board = {{'A', 'B', 'C'}, {'S', 'F', 'D'}, {'A', 'D', 'E'}};
System.out.println(exist(board, "BFDE"));`, 'char[][] b = new char[N][4]; exist(b, "ab");',
['From each cell, try all four directions. Mark the cell as used, explore, then restore it.', 'Each of the n cells can start a search with up to 3 new directions per letter: O(n × 3ᴸ). The chart fixes the word, so it grows with the cells only.', 'The stack is as deep as the word: O(L). Marking the board itself avoids a visited set.', 'Restore the cell even when the search fails. Otherwise later searches see a damaged board.'],
['Maze and route search', 'Try a path, and undo it when it fails: the basis of many puzzle solvers.'], { big: 'n × 3ᴸ', spaceNote: 'O(L), the word length' });
P('palindrome-partition', 'Palindrome Partitioning', '2ⁿ', 'n', 'palindrome-partitioning', `
static void explore(String s, int start, List<String> path, List<List<String>> result) {
    if (start == s.length()) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int end = start; end < s.length(); end++) {
        if (!isPalindrome(s, start, end)) continue;
        path.add(s.substring(start, end + 1));
        explore(s, end + 1, path, result);
        path.remove(path.size() - 1);
    }
}

static boolean isPalindrome(String s, int i, int j) {
    while (i < j) {
        if (s.charAt(i++) != s.charAt(j--)) return false;
    }
    return true;
}

static List<List<String>> partition(String s) {
    List<List<String>> result = new ArrayList<>();
    explore(s, 0, new ArrayList<>(), result);
    return result;
}`, `System.out.println(partition("aab"));`, 'partition("a".repeat(N));',
['Choose the first piece, only if it is a palindrome, then solve the rest of the string.', 'Between any two letters you may cut or not cut: 2ⁿ⁻¹ ways for a word like “aaaa”.', 'The path and stack are at most n deep. The output itself can be exponential, and the chart includes it.', 'Check the piece before exploring. This pruning removes whole branches early.'],
['Word segmentation', 'Splitting text without spaces, as in Chinese or in hashtags, explores cuts like this, usually with DP.'], { timeNote: 'O(n × 2ⁿ)', spaceNote: 'O(n) without the output', lab: '2ⁿ', ns: [2, 4, 6, 8, 10] });

/* ---- 7. Graphs ---- */
P('islands', 'Number of Islands', 'n', 'n', 'number-of-islands', `
static void sink(int[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] == 0) return;
    g[r][c] = 0;
    sink(g, r + 1, c);
    sink(g, r - 1, c);
    sink(g, r, c + 1);
    sink(g, r, c - 1);
}

static int count(int[][] g) {
    int islands = 0;
    for (int r = 0; r < g.length; r++) {
        for (int c = 0; c < g[0].length; c++) {
            if (g[r][c] == 1) {
                islands++;
                sink(g, r, c);
            }
        }
    }
    return islands;
}`, `int[][] g = {{1, 1, 0}, {0, 1, 0}, {0, 0, 1}};
System.out.println(count(g));`, 'int[][] g = new int[N][2]; for (int[] r : g) Arrays.fill(r, 1); count(g);',
['When you meet land, count one island and sink all of it, so it is never counted again.', 'Each cell is sunk at most once and looked at from at most four sides. Here n is the number of cells.', 'If everything is land, the recursion can be n cells deep.', 'On a huge grid the recursion may overflow the stack. Use a queue (BFS) then.'],
['Image processing', 'Counting separate objects in a black and white image is called connected component labelling.'], { ns: [8, 16, 32, 48, 64, 96], timeNote: 'O(rows × cols)' });
P('max-area-island', 'Max Area of Island', 'n', 'n', 'max-area-of-island', `
static int area(int[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] == 0) return 0;
    g[r][c] = 0;
    return 1 + area(g, r + 1, c) + area(g, r - 1, c) + area(g, r, c + 1) + area(g, r, c - 1);
}

static int maxArea(int[][] g) {
    int best = 0;
    for (int r = 0; r < g.length; r++) {
        for (int c = 0; c < g[0].length; c++) best = Math.max(best, area(g, r, c));
    }
    return best;
}`, `int[][] g = {{1, 1, 0}, {0, 1, 0}, {1, 0, 1}};
System.out.println(maxArea(g));`, 'int[][] g = new int[N][2]; for (int[] r : g) Arrays.fill(r, 1); maxArea(g);',
['The same flood fill as Number of Islands, but each call returns how much land it found.', 'Each cell is counted once.', 'The recursion can be as deep as the largest island.', 'Set the cell to 0 before the recursive calls. Otherwise two neighbours call each other forever.'],
['Paint bucket', 'The fill tool in an image editor spreads to connected pixels in this way.'], { ns: [8, 16, 32, 48, 64, 96], timeNote: 'O(rows × cols)' });
P('clone-graph', 'Clone Graph', 'n', 'n', 'clone-graph', `
static class Node {
    int val;
    List<Node> links = new ArrayList<>();
    Node(int val) { this.val = val; }
}

static Node copy(Node node, Map<Node, Node> done) {
    if (done.containsKey(node)) return done.get(node);
    Node clone = new Node(node.val);
    done.put(node, clone);
    for (Node other : node.links) {
        clone.links.add(copy(other, done));
    }
    return clone;
}`, `Node a = new Node(1), b = new Node(2), c = new Node(3);
a.links.add(b);
b.links.add(a);
b.links.add(c);
c.links.add(b);
Node clone = copy(a, new HashMap<>());
System.out.println(clone.links.get(0).links.size());`, 'Node head = new Node(0), t = head; for (int i = 1; i < N; i++) { Node x = new Node(i); t.links.add(x); x.links.add(t); t = x; } copy(head, new HashMap<>());',
['Keep a map from each original to its copy. If a node was already copied, return that copy. This also stops endless loops.', 'Each node is copied once and each connection is followed once from each side: O(V + E).', 'The map, the stack and the copied graph.', 'Put the clone in the map before visiting its links. Afterwards is too late, because a cycle never ends.'],
['Copying environments', 'Duplicating a set of linked cloud resources must keep the links between the copies, not to the originals.'], { timeNote: 'O(V + E)' });
P('rotting-oranges', 'Rotting Oranges (multi-source BFS)', 'n', 'n', 'rotting-oranges', `
static int minutes(int[][] g) {
    Queue<int[]> queue = new ArrayDeque<>();
    int fresh = 0, time = 0;
    for (int r = 0; r < g.length; r++) {
        for (int c = 0; c < g[0].length; c++) {
            if (g[r][c] == 2) queue.offer(new int[]{r, c});
            if (g[r][c] == 1) fresh++;
        }
    }
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    while (!queue.isEmpty() && fresh > 0) {
        time++;
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            int[] cell = queue.poll();
            for (int[] d : dirs) {
                int r = cell[0] + d[0], c = cell[1] + d[1];
                if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != 1) continue;
                g[r][c] = 2;
                fresh--;
                queue.offer(new int[]{r, c});
            }
        }
    }
    return fresh == 0 ? time : -1;
}`, `int[][] g = {{2, 1, 1}, {1, 1, 0}, {0, 1, 1}};
System.out.println(minutes(g));`, 'int[][] g = new int[N][2]; for (int[] r : g) Arrays.fill(r, 2); g[0][0] = 1; minutes(g);',
['Put all rotten oranges in the queue at the start. BFS then spreads from all of them at once, one minute per level.', 'Each cell enters the queue at most once.', 'The queue can hold a large part of the grid.', 'Mark a cell when you add it to the queue, not when you remove it. Otherwise it is added twice.'],
['Spread of failure', 'How long until a fault that starts in several places reaches every node?'], { timeNote: 'O(rows × cols)' });
P('pacific-atlantic', 'Pacific Atlantic Water Flow', 'n', 'n', 'pacific-atlantic-water-flow', `
static void climb(int[][] h, boolean[][] seen, int r, int c, int from) {
    if (r < 0 || c < 0 || r >= h.length || c >= h[0].length) return;
    if (seen[r][c] || h[r][c] < from) return;
    seen[r][c] = true;
    climb(h, seen, r + 1, c, h[r][c]);
    climb(h, seen, r - 1, c, h[r][c]);
    climb(h, seen, r, c + 1, h[r][c]);
    climb(h, seen, r, c - 1, h[r][c]);
}

static int countBoth(int[][] h) {
    int rows = h.length, cols = h[0].length, both = 0;
    boolean[][] pacific = new boolean[rows][cols], atlantic = new boolean[rows][cols];
    for (int r = 0; r < rows; r++) {
        climb(h, pacific, r, 0, 0);
        climb(h, atlantic, r, cols - 1, 0);
    }
    for (int c = 0; c < cols; c++) {
        climb(h, pacific, 0, c, 0);
        climb(h, atlantic, rows - 1, c, 0);
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (pacific[r][c] && atlantic[r][c]) both++;
        }
    }
    return both;
}`, `System.out.println(countBoth(new int[][]{{1, 2, 3}, {8, 9, 4}, {7, 6, 5}}));`, 'int[][] h = new int[N][2]; countBoth(h);',
['Reverse the question. Start at each ocean and climb uphill. Cells reached from both oceans are the answer. (LeetCode wants the list of cells; this counts them.)', 'Each cell is visited at most once for each ocean.', 'Two boolean grids plus the recursion.', 'Starting a search from every cell is O(n²). Starting from the edges is what makes it linear.'],
['Reverse reachability', 'Garbage collectors do the same: they start from the roots, not from each object.'], { timeNote: 'O(rows × cols)' });
P('course-schedule', 'Course Schedule (cycle detection)', 'n', 'n', 'course-schedule', `
static boolean hasCycle(List<List<Integer>> graph, int[] state, int node) {
    if (state[node] == 1) return true;
    if (state[node] == 2) return false;
    state[node] = 1;
    for (int next : graph.get(node)) {
        if (hasCycle(graph, state, next)) return true;
    }
    state[node] = 2;
    return false;
}

static boolean canFinish(int n, int[][] deps) {
    List<List<Integer>> graph = new ArrayList<>();
    for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
    for (int[] d : deps) graph.get(d[0]).add(d[1]);
    int[] state = new int[n];
    for (int i = 0; i < n; i++) {
        if (hasCycle(graph, state, i)) return false;
    }
    return true;
}`, `System.out.println(canFinish(4, new int[][]{{1, 0}, {2, 1}, {0, 3}, {3, 2}}));`, 'int[][] d = new int[N - 1][2]; for (int i = 0; i < N - 1; i++) { d[i][0] = i; d[i][1] = i + 1; } canFinish(N, d);',
['Three states: 0 not seen, 1 on the current path, 2 finished. Meeting a node that is on the current path means a cycle.', 'Each node is finished once and each dependency is followed once: O(V + E).', 'The graph, the states and the recursion.', 'One visited flag is not enough. Reaching a finished node by another path is fine and is not a cycle.'],
['Circular imports', 'Bundlers and linters find import cycles with this method. Databases find deadlocks as a cycle of waiting transactions.'], { timeNote: 'O(V + E)' });
P('components', 'Connected Components (union-find)', 'n', 'n', 'number-of-connected-components-in-an-undirected-graph', `
static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

static int components(int n, int[][] edges) {
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int groups = n;
    for (int[] e : edges) {
        int a = find(parent, e[0]), b = find(parent, e[1]);
        if (a != b) {
            parent[a] = b;
            groups--;
        }
    }
    return groups;
}`, `System.out.println(components(6, new int[][]{{0, 1}, {1, 2}, {3, 4}, {0, 2}}));`, 'int[][] e = new int[N - 1][2]; for (int i = 0; i < N - 1; i++) { e[i][0] = i; e[i][1] = i + 1; } components(N, e);',
['Each group has a leader. To join two groups, make one leader follow the other. While searching for a leader, shorten the path for next time.', 'With path shortening and joining by size, each find is almost O(1). This short version skips the size rule, so it only promises O(log n) per find, averaged over many finds.', 'One int per node.', 'Join the leaders, not the nodes themselves. parent[e[0]] = e[1] breaks groups apart.'],
['Kruskal’s algorithm', 'Building the cheapest network that connects all sites uses union-find to avoid loops.'], { timeNote: 'Close to O(V + E)' });
P('valid-tree', 'Graph Valid Tree', 'n', 'n', 'graph-valid-tree', `
static int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}

static boolean isTree(int n, int[][] edges) {
    if (edges.length != n - 1) return false;
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int[] e : edges) {
        int a = find(parent, e[0]), b = find(parent, e[1]);
        if (a == b) return false;
        parent[a] = b;
    }
    return true;
}`, `System.out.println(isTree(5, new int[][]{{0, 1}, {0, 2}, {0, 3}, {1, 4}}));`, 'int[][] e = new int[N - 1][2]; for (int i = 0; i < N - 1; i++) { e[i][0] = i; e[i][1] = i + 1; } isTree(N, e);',
['A tree with n nodes has exactly n − 1 edges and no cycle. If an edge joins two nodes that are already in one group, it creates a cycle.', 'One pass over the edges with almost constant finds.', 'One int per node.', 'Check both rules. n − 1 edges can still contain a cycle plus a separate node.'],
['Spanning Tree Protocol', 'Network switches turn off some links until the network is a tree, so packets cannot circle forever.'], { timeNote: 'Close to O(n)' });

/* ---- 8. 1-D dynamic programming ---- */
P('climbing-stairs', 'Climbing Stairs', 'n', '1', 'climbing-stairs', `
static int climb(int n) {
    int one = 1, two = 1;
    for (int i = 2; i <= n; i++) {
        int ways = one + two;
        two = one;
        one = ways;
    }
    return one;
}`, `System.out.println(climb(6));`, 'climb(N);',
['To reach step i, you came from i − 1 or i − 2. So ways(i) = ways(i − 1) + ways(i − 2).', 'One addition per step.', 'Only the last two answers matter, so two ints replace the table.', 'State: ways to reach step i. Transition: sum of the two before. Say these two sentences for every DP problem.'],
['Counting paths', 'The number of ways a request can pass through a chain of retries follows similar sums.'], { vs: 'fib' });
P('min-cost-stairs', 'Min Cost Climbing Stairs', 'n', '1', 'min-cost-climbing-stairs', `
static int minCost(int[] cost) {
    int one = 0, two = 0;
    for (int i = 2; i <= cost.length; i++) {
        int here = Math.min(one + cost[i - 1], two + cost[i - 2]);
        two = one;
        one = here;
    }
    return one;
}`, `System.out.println(minCost(new int[]{1, 100, 1, 1, 100, 1}));`, 'int[] a = new int[N]; minCost(a);',
['State: the cheapest way to stand on step i. Transition: the cheaper of coming from one or two steps below.', 'One pass.', 'Two ints.', 'The top is one step after the last item, so the loop runs to i = cost.length.'],
['Cheapest route', 'Shortest path on a line. Routing on real maps generalises the same min over previous places.']);
P('house-robber', 'House Robber', 'n', '1', 'house-robber', `
static int rob(int[] money) {
    int before = 0, best = 0;
    for (int m : money) {
        int now = Math.max(best, before + m);
        before = best;
        best = now;
    }
    return best;
}`, `System.out.println(rob(new int[]{2, 7, 9, 3, 1}));`, 'int[] a = new int[N]; rob(a);',
['State: the best total up to this house. Transition: skip it (keep best), or take it (best from two houses back + this one).', 'One pass, one decision per house.', 'Two ints.', 'Taking every second house is not always right. For 2, 1, 1, 2 the best is the first and the last.'],
['Choosing non-conflicting slots', 'Pick the most valuable bookings when neighbouring slots cannot both be used.']);
P('house-robber-2', 'House Robber II', 'n', '1', 'house-robber-ii', `
static int line(int[] money, int from, int to) {
    int before = 0, best = 0;
    for (int i = from; i <= to; i++) {
        int now = Math.max(best, before + money[i]);
        before = best;
        best = now;
    }
    return best;
}

static int rob(int[] money) {
    int n = money.length;
    if (n == 1) return money[0];
    return Math.max(line(money, 0, n - 2), line(money, 1, n - 1));
}`, `System.out.println(rob(new int[]{2, 3, 2, 4}));`, 'int[] a = new int[N]; rob(a);',
['The houses form a circle, so the first and last cannot both be taken. Solve the line without the last, then without the first.', 'Two passes.', 'A few ints.', 'With one house, both ranges are empty. That case needs its own line.'],
['Breaking a circle', 'Cutting a circular problem into two straight ones is a common trick for ring buffers and schedules.']);
P('longest-palindrome', 'Longest Palindromic Substring', 'n²', '1', 'longest-palindromic-substring', `
static String longest(String s) {
    int start = 0, best = 0;
    for (int i = 0; i < s.length(); i++) {
        for (int gap = 0; gap <= 1; gap++) {
            int left = i, right = i + gap;
            while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
                left--;
                right++;
            }
            if (right - left - 1 > best) {
                best = right - left - 1;
                start = left + 1;
            }
        }
    }
    return s.substring(start, start + best);
}`, `System.out.println(longest("babad"));`, 'longest("a".repeat(N));',
['Every palindrome has a centre. Try each centre and grow outwards while both sides match.', '2n centres, and each can grow up to n/2 steps.', 'A few ints. The DP table version needs O(n²) memory for the same time.', 'Even-length palindromes have their centre between two letters. That is what gap = 1 is for.'],
['Finding repeats in DNA', 'Mirrored sequences are found by extending from a centre.'], { ns: NS2 });
P('decode-ways', 'Decode Ways', 'n', '1', 'decode-ways', `
static int ways(String s) {
    int one = s.charAt(0) == '0' ? 0 : 1, two = 1;
    for (int i = 1; i < s.length(); i++) {
        int now = 0;
        if (s.charAt(i) != '0') now += one;
        int pair = (s.charAt(i - 1) - '0') * 10 + (s.charAt(i) - '0');
        if (pair >= 10 && pair <= 26) now += two;
        two = one;
        one = now;
    }
    return one;
}`, `System.out.println(ways("2261"));`, 'ways("3".repeat(N));',
['State: ways to read the first i digits. Transition: the last letter used one digit (if not 0) or two digits (if 10 to 26).', 'One pass.', 'Two ints.', 'Zero is the difficulty. “0” alone means nothing, and only 10 and 20 can contain it.'],
['Ambiguous formats', 'If a format can be read in more than one way, parsers need separators or fixed widths. This counts how ambiguous it is.']);
P('coin-change', 'Coin Change', 'n', 'n', 'coin-change', `
static int fewest(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int coin : coins) {
            if (coin <= a) dp[a] = Math.min(dp[a], dp[a - coin] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`, `System.out.println(fewest(new int[]{1, 3, 4}, 6));`, 'fewest(new int[]{1, 3, 4}, N);',
['State: the fewest coins for amount a. Transition: try each coin as the last one and use the stored answer for the rest.', 'amount × number of coins. Here n is the amount.', 'One slot for each amount.', 'Always taking the biggest coin fails. For 6 with coins 1, 3, 4 it gives 4 + 1 + 1, but 3 + 3 is better.'],
['Packing and billing', 'Filling an exact quantity with the fewest pack sizes.'], { timeNote: 'O(amount × coins). The chart uses 3 coins' });
P('max-product', 'Maximum Product Subarray', 'n', '1', 'maximum-product-subarray', `
static int maxProduct(int[] nums) {
    int best = nums[0], high = nums[0], low = nums[0];
    for (int i = 1; i < nums.length; i++) {
        int x = nums[i];
        int a = high * x, b = low * x;
        high = Math.max(x, Math.max(a, b));
        low = Math.min(x, Math.min(a, b));
        best = Math.max(best, high);
    }
    return best;
}`, `System.out.println(maxProduct(new int[]{2, 3, -2, 4, -1}));`, 'int[] a = new int[N]; maxProduct(a);',
['A negative number turns the smallest product into the largest. So carry both the highest and the lowest product.', 'One pass.', 'Three ints.', 'Calculate a and b before changing high. Otherwise low is computed from the new high.'],
['Compounding returns', 'Growth over time multiplies, so the best period is a maximum product, not a maximum sum.'], { vs: 'kadane' });
P('word-break', 'Word Break', 'n²', 'n', 'word-break', `
static boolean canBreak(String s, List<String> words) {
    Set<String> dict = new HashSet<>(words);
    boolean[] dp = new boolean[s.length() + 1];
    dp[0] = true;
    for (int end = 1; end <= s.length(); end++) {
        for (int start = 0; start < end; start++) {
            if (dp[start] && dict.contains(s.substring(start, end))) {
                dp[end] = true;
                break;
            }
        }
    }
    return dp[s.length()];
}`, `System.out.println(canBreak("ragauth", Arrays.asList("rag", "auth", "rage")));`, 'canBreak("a".repeat(N), Arrays.asList("b"));',
['State: can the first i letters be split? Transition: some earlier split point works, and the piece after it is a word.', 'n end points × n start points. Copying each substring adds up to another factor of n in the worst case.', 'One boolean for each position, plus the dictionary.', 'Always taking the longest word first fails. In the example, “rage” would leave “uth”.'],
['Tokenizers', 'Language models split text into pieces from a vocabulary. Unigram tokenizers find the best split with DP like this.'], { ns: NS2, timeNote: 'O(n²) checks. With the substring copies, up to O(n³)' });
P('lis', 'Longest Increasing Subsequence', 'n²', 'n', 'longest-increasing-subsequence', `
static int lis(int[] nums) {
    int[] dp = new int[nums.length];
    int best = 0;
    for (int i = 0; i < nums.length; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
        }
        best = Math.max(best, dp[i]);
    }
    return best;
}`, `System.out.println(lis(new int[]{10, 9, 2, 5, 3, 7}));`, 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = i; lis(a);',
['State: the longest increasing subsequence that ends at i. Transition: extend the best earlier one that ends in a smaller number.', 'Each item looks back at all earlier items.', 'One int per item.', 'The answer is the maximum of dp, not its last value. A binary search version runs in O(n log n), and interviewers often ask for it next.'],
['Vue 3', 'Its list diff uses the longest increasing subsequence to move as few DOM nodes as possible.'], { ns: NS2 });

/* ---- 9. Intervals and greedy ---- */
P('insert-interval', 'Insert Interval', 'n', 'n', 'insert-interval', `
static int[][] insert(int[][] list, int[] add) {
    List<int[]> result = new ArrayList<>();
    int i = 0, n = list.length;
    while (i < n && list[i][1] < add[0]) result.add(list[i++]);
    while (i < n && list[i][0] <= add[1]) {
        add[0] = Math.min(add[0], list[i][0]);
        add[1] = Math.max(add[1], list[i][1]);
        i++;
    }
    result.add(add);
    while (i < n) result.add(list[i++]);
    return result.toArray(new int[result.size()][]);
}`, `int[][] list = {{1, 2}, {3, 5}, {8, 10}};
System.out.println(Arrays.deepToString(insert(list, new int[]{4, 9})));`, 'int[][] l = new int[N][2]; for (int i = 0; i < N; i++) { l[i][0] = 3 * i; l[i][1] = 3 * i + 1; } insert(l, new int[]{3 * N, 3 * N + 1});',
['Three parts: intervals fully before, intervals that overlap (merge them into the new one), and intervals fully after.', 'One pass, because the list is already sorted.', 'The result list.', 'Overlap means start ≤ other end and end ≥ other start. Get this one condition right and the rest follows.'],
['Calendars', 'Adding a meeting and showing the combined busy time.']);
P('merge-intervals', 'Merge Intervals', 'n log n', 'n', 'merge-intervals', `
static int[][] merge(int[][] list) {
    Arrays.sort(list, (a, b) -> a[0] - b[0]);
    List<int[]> result = new ArrayList<>();
    for (int[] cur : list) {
        int[] last = result.isEmpty() ? null : result.get(result.size() - 1);
        if (last != null && cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);
        else result.add(cur);
    }
    return result.toArray(new int[result.size()][]);
}`, `int[][] list = {{8, 10}, {1, 3}, {2, 6}, {15, 18}};
System.out.println(Arrays.deepToString(merge(list)));`, 'int[][] l = new int[N][2]; for (int i = 0; i < N; i++) { l[i][0] = (i * 37) % 257 * 3; l[i][1] = l[i][0] + 1; } merge(l);',
['Sort by start. Then an interval can only overlap the last one in the result.', 'Sorting dominates. The scan is O(n).', 'The result, plus what the sort uses.', 'Take the max of both ends. The new interval may lie completely inside the last one.'],
['Incident reports', 'Overlapping alerts are merged into one outage before calculating downtime.']);
P('non-overlapping', 'Non-overlapping Intervals', 'n log n', '1', 'non-overlapping-intervals', `
static int removals(int[][] list) {
    Arrays.sort(list, (a, b) -> a[1] - b[1]);
    int removed = 0, end = Integer.MIN_VALUE;
    for (int[] cur : list) {
        if (cur[0] >= end) end = cur[1];
        else removed++;
    }
    return removed;
}`, `System.out.println(removals(new int[][]{{1, 2}, {2, 3}, {3, 4}, {1, 3}}));`, 'int[][] l = new int[N][2]; for (int i = 0; i < N; i++) { l[i][0] = (i * 37) % 257; l[i][1] = l[i][0] + 1; } removals(l);',
['Always keep the interval that ends first. It leaves the most room for everything after it.', 'Sorting, then one scan.', 'Two ints, plus what the sort uses.', 'Sort by end, not by start. A long interval that starts early can block many short ones.'],
['Room booking', 'Fit as many meetings as possible into one room.']);
P('meeting-rooms', 'Meeting Rooms', 'n log n', '1', 'meeting-rooms', `
static boolean canAttend(int[][] meetings) {
    Arrays.sort(meetings, (a, b) -> a[0] - b[0]);
    for (int i = 1; i < meetings.length; i++) {
        if (meetings[i][0] < meetings[i - 1][1]) return false;
    }
    return true;
}`, `System.out.println(canAttend(new int[][]{{15, 20}, {0, 10}, {9, 12}}));`, 'int[][] l = new int[N][2]; for (int i = 0; i < N; i++) { l[i][0] = (i * 37) % 257 * 2; l[i][1] = l[i][0] + 1; } canAttend(l);',
['After sorting by start, a clash can only happen between neighbours.', 'Sorting, then one scan.', 'Nothing beyond what the sort uses.', 'A meeting that starts exactly when another ends is not a clash, so use <, not <=.'],
['Double-booking checks', 'A booking system refuses a slot that overlaps an existing one. PostgreSQL can enforce this with an exclusion constraint.']);
P('meeting-rooms-2', 'Meeting Rooms II', 'n log n', 'n', 'meeting-rooms-ii', `
static int rooms(int[][] meetings) {
    Arrays.sort(meetings, (a, b) -> a[0] - b[0]);
    PriorityQueue<Integer> ends = new PriorityQueue<>();
    for (int[] m : meetings) {
        if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();
        ends.offer(m[1]);
    }
    return ends.size();
}`, `System.out.println(rooms(new int[][]{{0, 30}, {5, 10}, {15, 20}, {6, 9}}));`, 'int[][] l = new int[N][2]; for (int i = 0; i < N; i++) { l[i][0] = (i * 37) % 257; l[i][1] = 1000 - l[i][0]; } rooms(l);',
['The heap holds the end time of each busy room. If the earliest one has ended, reuse that room. Otherwise open a new one.', 'Sorting plus one heap insert and at most one removal per meeting.', 'If all meetings overlap, n rooms are busy.', 'Only the earliest ending room matters. If that one is still busy, all are.'],
['Peak concurrency', 'How many servers or connections are needed at the busiest moment?']);
P('jump-game', 'Jump Game', 'n', '1', 'jump-game', `
static boolean canReach(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}`, `System.out.println(canReach(new int[]{3, 2, 1, 0, 4}));`, 'int[] a = new int[N]; Arrays.fill(a, 1); canReach(a);',
['Track the farthest index you can reach. If you ever stand beyond it, you are stuck.', 'One pass.', 'One int.', 'You do not need to choose a jump. The farthest reach already includes every choice, and that is why greedy is safe.'],
['Fuel range', 'Can a vehicle reach the end with the charging stations on the way?']);
P('jump-game-2', 'Jump Game II', 'n', '1', 'jump-game-ii', `
static int jumps(int[] nums) {
    int jumps = 0, end = 0, reach = 0;
    for (int i = 0; i < nums.length - 1; i++) {
        reach = Math.max(reach, i + nums[i]);
        if (i == end) {
            jumps++;
            end = reach;
        }
    }
    return jumps;
}`, `System.out.println(jumps(new int[]{2, 3, 1, 1, 4}));`, 'int[] a = new int[N]; Arrays.fill(a, 1); jumps(a);',
['It is BFS without a queue. end marks the last index reachable with the current number of jumps. When you get there, one more jump is needed.', 'One pass.', 'Three ints.', 'Stop before the last index. Otherwise an extra jump is counted at the end.'],
['Fewest hops', 'The smallest number of refuelling stops on a route.']);
P('gas-station', 'Gas Station', 'n', '1', 'gas-station', `
static int start(int[] gas, int[] cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.length; i++) {
        int gain = gas[i] - cost[i];
        total += gain;
        tank += gain;
        if (tank < 0) {
            start = i + 1;
            tank = 0;
        }
    }
    return total >= 0 ? start : -1;
}`, `System.out.println(start(new int[]{1, 2, 3, 4, 5}, new int[]{3, 4, 5, 1, 2}));`, 'int[] a = new int[N]; start(a, a);',
['If the tank runs empty at i, no station between start and i can work either. So jump straight to i + 1.', 'One pass, in place of trying every start.', 'Three ints.', 'The total decides whether an answer exists. If total gas ≥ total cost, the last chosen start always works.'],
['Cash flow', 'From which month can you start so that the balance never goes negative?']);
P('partition-labels', 'Partition Labels', 'n', '1', 'partition-labels', `
static List<Integer> partition(String s) {
    int[] last = new int[26];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
    List<Integer> sizes = new ArrayList<>();
    int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        end = Math.max(end, last[s.charAt(i) - 'a']);
        if (i == end) {
            sizes.add(end - start + 1);
            start = i + 1;
        }
    }
    return sizes;
}`, `System.out.println(partition("ababcbacadefeg"));`, 'partition("a".repeat(N));',
['A part must stretch to the last place where any of its letters appears. When you reach that place, cut.', 'Two passes.', '26 ints. The output has at most 26 parts.', 'Extend end with every letter you pass, not only the first one.'],
['Splitting work', 'Divide a log into chunks so that no user session is cut in two.']);

/* ---- Design and extra ---- */
P('n-queens', 'N-Queens', 'n!', 'n', 'n-queens', `
static int place(int n, int row, boolean[] cols, boolean[] down, boolean[] up) {
    if (row == n) return 1;
    int ways = 0;
    for (int c = 0; c < n; c++) {
        if (cols[c] || down[row - c + n] || up[row + c]) continue;
        cols[c] = down[row - c + n] = up[row + c] = true;
        ways += place(n, row + 1, cols, down, up);
        cols[c] = down[row - c + n] = up[row + c] = false;
    }
    return ways;
}

static int queens(int n) {
    return place(n, 0, new boolean[n], new boolean[2 * n + 1], new boolean[2 * n]);
}`, `System.out.println(queens(4));`, 'queens(N);',
['Place one queen per row. On a diagonal, row − c or row + c stays the same, so three arrays tell you at once whether a square is attacked. (LeetCode wants the boards; this counts them.)', 'At most n choices, then fewer and fewer: O(n!) is the upper limit. Pruning makes the real count much smaller, as the chart shows.', 'Three small arrays and n stack frames.', 'Undo all three marks after exploring. Forgetting one blocks valid squares later.'],
['Constraint solvers', 'Timetables and pod placement rules are solved by trying, checking conflicts early and undoing.'], { ns: [2, 3, 4, 5, 6, 7], fit: 1 });
P('design-twitter', 'Design Twitter', 'n', '1', 'design-twitter', `
static class Twitter {
    int clock = 0;
    Map<Integer, List<int[]>> tweets = new HashMap<>();
    Map<Integer, Set<Integer>> follows = new HashMap<>();

    void post(int user, int tweet) {
        if (!tweets.containsKey(user)) tweets.put(user, new ArrayList<>());
        tweets.get(user).add(new int[]{clock++, tweet});
    }

    void follow(int user, int other) {
        if (!follows.containsKey(user)) follows.put(user, new HashSet<>());
        follows.get(user).add(other);
    }

    List<Integer> feed(int user) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> b[0] - a[0]);
        Set<Integer> people = new HashSet<>(follows.getOrDefault(user, new HashSet<>()));
        people.add(user);
        for (int p : people) {
            List<int[]> list = tweets.getOrDefault(p, new ArrayList<>());
            int i = list.size() - 1;
            if (i >= 0) heap.offer(new int[]{list.get(i)[0], list.get(i)[1], p, i});
        }
        List<Integer> result = new ArrayList<>();
        while (!heap.isEmpty() && result.size() < 10) {
            int[] top = heap.poll();
            result.add(top[1]);
            int i = top[3] - 1;
            List<int[]> list = tweets.get(top[2]);
            if (i >= 0) heap.offer(new int[]{list.get(i)[0], list.get(i)[1], top[2], i});
        }
        return result;
    }
}`, `Twitter t = new Twitter();
t.post(1, 101);
t.post(2, 201);
t.post(1, 102);
t.follow(1, 2);
System.out.println(t.feed(1));`, 'Twitter t = new Twitter(); for (int i = 0; i < N; i++) { t.post(i, i); t.follow(0, i); } t.feed(0);',
['Each person’s tweets are already in time order. The feed merges the newest of each with a heap: Merge K Sorted Lists again.', 'The chart measures one feed. It looks at each of the n people followed, then takes 10 tweets.', 'One heap entry for each person followed.', 'Do not collect and sort every tweet. Only 10 are needed.'],
['Real social feeds', 'Twitter prepared feeds in advance for most users and merged very popular accounts in at read time.'], { per: 'per feed', lab: 'n', space: 'n', timeNote: 'About O(f log f) for f people followed at worst' });

/* Order of the roadmap. */
const ROAD = [
  ['Basics', 'array-access two-sum-brute bubble-sort hashmap fast-power prefix-sum merge-sort fib fib-memo'],
  ['1 Arrays, hashing', 'contains-duplicate valid-anagram two-sum group-anagrams top-k-frequent encode-decode product-except-self valid-sudoku longest-consecutive'],
  ['2 Pointers, window', 'valid-palindrome two-pointers three-sum container-water trapping-rain best-time-stock sliding-window char-replacement permutation-in-string min-window'],
  ['3 Stack, search', 'valid-parentheses min-stack rpn monotonic-stack car-fleet binary-search search-matrix koko find-min-rotated search-rotated time-map'],
  ['4 Linked list', 'reverse-list merge-two-lists cycle reorder-list remove-nth copy-random-list add-two-numbers find-duplicate lru merge-k-lists'],
  ['5 Trees', 'invert-tree tree-depth diameter balanced-tree subtree lca-bst level-order right-side-view validate-bst kth-smallest-bst build-tree'],
  ['6 Heap, backtrack', 'min-heap kth-stream last-stone k-closest top-k task-scheduler median-stream subsets combination-sum permutations word-search palindrome-partition'],
  ['7 Graphs', 'bfs islands max-area-island clone-graph rotting-oranges pacific-atlantic course-schedule topo-sort components valid-tree'],
  ['8 1-D DP', 'climbing-stairs min-cost-stairs house-robber house-robber-2 longest-palindrome decode-ways coin-change max-product word-break lis'],
  ['9 Intervals, greedy', 'insert-interval merge-intervals non-overlapping meeting-rooms meeting-rooms-2 kadane jump-game jump-game-2 gas-station partition-labels'],
  ['Extra', 'n-queens trie design-twitter lcs'],
].map(([name, ids]) => ({ name, ids: ids.split(' ') }));
const RENAME = { 'two-pointers': ['Two Sum II (two pointers)', 'two-sum-ii-input-array-is-sorted'], 'sliding-window': ['Longest Substring Without Repeating Characters', 'longest-substring-without-repeating-characters'], 'valid-parentheses': ['Valid Parentheses', 'valid-parentheses'], 'monotonic-stack': ['Daily Temperatures (monotonic stack)', 'daily-temperatures'], 'reverse-list': ['Reverse Linked List', 'reverse-linked-list'], cycle: ['Linked List Cycle (fast and slow)', 'linked-list-cycle'], lru: ['LRU Cache', 'lru-cache'], 'tree-depth': ['Maximum Depth of Binary Tree', 'maximum-depth-of-binary-tree'], 'top-k': ['Kth Largest Element in an Array', 'kth-largest-element-in-an-array'], subsets: ['Subsets', 'subsets'], permutations: ['Permutations', 'permutations'], 'topo-sort': ['Course Schedule II (topological sort)', 'course-schedule-ii'], kadane: ['Maximum Subarray (Kadane)', 'maximum-subarray'], 'two-sum': ['Two Sum', 'two-sum'], 'binary-search': ['Binary Search', 'binary-search'], trie: ['Implement Trie (prefix tree)', 'implement-trie-prefix-tree'], lcs: ['Longest Common Subsequence (2-D DP)', 'longest-common-subsequence'] };
for (const l of LESSONS) if (RENAME[l.id]) [l.title, l.lc] = RENAME[l.id];
if (typeof module !== 'undefined') module.exports = { LESSONS, ROAD };
