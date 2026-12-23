/* Other ways to solve each problem, slowest first.
   W(problem, name, time, space, note, code, options). The code replaces the methods; main and the inputs stay the same.
   options: b = its own growth-lab input, ns = sizes, after = comes after the main solution, big/bigS = exact label */
const WAYS = {};
const W = (id, name, time, space, note, code, o = {}) => (WAYS[id] = WAYS[id] || []).push({ name, time, space, note, code: code.trim(), ...o });

/* ---- Basics ---- */
W('array-access', 'Swap without a temp variable', '1', '1', 'Works with sums, but it can overflow and it breaks when i equals j. A temp variable is clearer and safer.', `
static void swap(int[] a, int i, int j) {
    a[i] = a[i] + a[j];
    a[j] = a[i] - a[j];
    a[i] = a[i] - a[j];
}`, { after: 1 });
W('hashmap', 'Look at every key', 'n', '1', 'This ignores the buckets and compares key by key, like searching a plain list.', `
static int lookup(Map<String, Integer> stock, String key) {
    for (String k : stock.keySet()) {
        if (k.equals(key)) return stock.get(k);
    }
    return 0;
}`, { b: 'Map<String, Integer> stock = new HashMap<>(); for (int i = 0; i < N; i++) stock.put("k" + i, i); lookup(stock, "x");' });
W('fast-power', 'Multiply one by one', 'n', '1', 'Repeats the same multiplication exp times. Squaring skips most of that work.', `
static long power(long base, int exp) {
    long result = 1;
    for (int i = 0; i < exp; i++) result = result * base;
    return result;
}`);
W('fast-power', 'Recursive squaring', 'log n', 'log n', 'Easy to explain: xⁿ is the square of the half power. It costs one stack frame per halving.', `
static long power(long base, int exp) {
    if (exp == 0) return 1;
    long half = power(base, exp / 2);
    if (exp % 2 == 0) return half * half;
    return half * half * base;
}`);
W('prefix-sum', 'Add the range every time', 'n', '1', 'Fine for one question. With many questions the same numbers are added again and again.', `
static int[] build(int[] a) {
    return a;
}

static int rangeSum(int[] a, int l, int r) {
    int sum = 0;
    for (int i = l; i <= r; i++) sum += a[i];
    return sum;
}`, { b: 'int[] a = new int[N]; rangeSum(a, 0, N - 1);', big: 'n', per: 'per question' });
W('merge-sort', 'Insertion sort', 'n²', '1', 'Insert each item into the sorted part on its left. Good for tiny or nearly sorted input.', `
static void sort(int[] a, int lo, int hi) {
    for (int i = lo + 1; i < hi; i++) {
        int x = a[i], j = i - 1;
        while (j >= lo && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }
}`, { b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = N - i; sort(a, 0, N);' });
W('merge-sort', 'Quick sort', 'n log n', 'log n', 'Put smaller items before a pivot and repeat on both sides. No temp array, but a bad pivot makes it O(n²).', `
static void sort(int[] a, int lo, int hi) {
    if (hi - lo < 2) return;
    int pivot = a[(lo + hi) / 2], i = lo, j = hi - 1;
    while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j) {
            int temp = a[i];
            a[i] = a[j];
            a[j] = temp;
            i++;
            j--;
        }
    }
    sort(a, lo, j + 1);
    sort(a, i, hi);
}`, { after: 1, timeNote: 'O(n log n) on average, O(n²) at worst' });
W('bubble-sort', 'Selection sort', 'n²', '1', 'Find the smallest remaining item and put it in place. At most n swaps, but always n² comparisons.', `
static void sort(int[] a) {
    for (int i = 0; i < a.length; i++) {
        int small = i;
        for (int j = i + 1; j < a.length; j++) {
            if (a[j] < a[small]) small = j;
        }
        int temp = a[i];
        a[i] = a[small];
        a[small] = temp;
    }
}`, { after: 1 });
W('bubble-sort', 'Counting sort', 'n', 'n', 'For small whole numbers, count each value and write them back. No comparisons at all.', `
static void sort(int[] a) {
    int max = 0;
    for (int x : a) max = Math.max(max, x);
    int[] count = new int[max + 1];
    for (int x : a) count[x]++;
    int i = 0;
    for (int v = 0; v <= max; v++) {
        while (count[v] > 0) {
            a[i++] = v;
            count[v]--;
        }
    }
}`, { after: 1, timeNote: 'O(n + largest value)', spaceNote: 'O(largest value)' });
W('fib-memo', 'Plain recursion', '2ⁿ', 'n', 'Two sentences of code, but fib(2) is worked out again and again. Follow the ×N counts to see it.', `
static int solve(int n) {
    if (n <= 1) return n;
    return solve(n - 1) + solve(n - 2);
}`, { ns: [4, 6, 8, 10, 12, 14, 16], timeNote: 'O(2ⁿ) as the usual limit, about 1.618ⁿ exactly' });
W('fib-memo', 'Bottom-up table', 'n', 'n', 'Fill the answers from small to large. Same work as the memo, without recursion.', `
static int solve(int n) {
    int[] dp = new int[n + 2];
    dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}`, { after: 1 });
W('fib-memo', 'Two variables', 'n', '1', 'Each answer needs only the last two, so the table is not needed. This is the easiest version to write and the best.', `
static int solve(int n) {
    int a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        int next = a + b;
        a = b;
        b = next;
    }
    return a;
}`, { after: 1 });

/* ---- 1. Arrays and hashing ---- */
W('contains-duplicate', 'Compare every pair', 'n²', '1', 'The same numbers are looked at again for every i.', `
static boolean hasDuplicate(int[] nums) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] == nums[j]) return true;
        }
    }
    return false;
}`);
W('contains-duplicate', 'Sort first', 'n log n', '1', 'After sorting, equal numbers are neighbours. Saves memory, costs sorting time.', `
static boolean hasDuplicate(int[] nums) {
    Arrays.sort(nums);
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] == nums[i - 1]) return true;
    }
    return false;
}`, { b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = (i * 37) % 257; hasDuplicate(a);' });
W('valid-anagram', 'Cross off letters', 'n²', 'n', 'For each letter of s, search for an unused match in t.', `
static boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    boolean[] used = new boolean[t.length()];
    for (int i = 0; i < s.length(); i++) {
        boolean found = false;
        for (int j = 0; j < t.length() && !found; j++) {
            if (!used[j] && t.charAt(j) == s.charAt(i)) {
                used[j] = true;
                found = true;
            }
        }
        if (!found) return false;
    }
    return true;
}`);
W('valid-anagram', 'Sort both words', 'n log n', 'n', 'Anagrams become the same word after sorting. Shortest to write.', `
static boolean isAnagram(String s, String t) {
    char[] a = s.toCharArray(), b = t.toCharArray();
    Arrays.sort(a);
    Arrays.sort(b);
    return Arrays.equals(a, b);
}`, { fit: 1 });
W('two-sum', 'Try every pair', 'n²', '1', 'Correct, and the right first answer to say aloud. The inner loop searches for a number you could look up.', `
static int[] twoSum(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == target) return new int[]{i, j};
        }
    }
    return new int[]{};
}`);
W('two-sum', 'Sort, then two pointers', 'n log n', 'n', 'Sorting makes the search easy, but you must carry the old indexes along.', `
static int[] twoSum(int[] nums, int target) {
    int[][] pairs = new int[nums.length][];
    for (int i = 0; i < nums.length; i++) pairs[i] = new int[]{nums[i], i};
    Arrays.sort(pairs, (a, b) -> a[0] - b[0]);
    int left = 0, right = nums.length - 1;
    while (left < right) {
        int sum = pairs[left][0] + pairs[right][0];
        if (sum == target) return new int[]{Math.min(pairs[left][1], pairs[right][1]), Math.max(pairs[left][1], pairs[right][1])};
        if (sum < target) left++;
        else right--;
    }
    return new int[]{};
}`, { b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = (i * 37) % 257; twoSum(a, -5);' });
W('group-anagrams', 'Compare with every group', 'n²', 'n', 'Each word is checked against one word from every existing group.', `
static List<List<String>> group(String[] words) {
    List<List<String>> groups = new ArrayList<>();
    for (String w : words) {
        boolean placed = false;
        for (List<String> g : groups) {
            if (!placed && same(g.get(0), w)) {
                g.add(w);
                placed = true;
            }
        }
        if (!placed) {
            List<String> fresh = new ArrayList<>();
            fresh.add(w);
            groups.add(fresh);
        }
    }
    return groups;
}

static boolean same(String a, String b) {
    char[] x = a.toCharArray(), y = b.toCharArray();
    Arrays.sort(x);
    Arrays.sort(y);
    return Arrays.equals(x, y);
}`, { b: 'String[] w = new String[N]; for (int i = 0; i < N; i++) w[i] = "" + (1000 + i); group(w);', ns: [4, 8, 16, 24, 32, 48], fit: 1 });
W('group-anagrams', 'Letter counts as the key', 'n', 'n', 'Count 26 letters in place of sorting. Better for long words, more code for short ones.', `
static List<List<String>> group(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String w : words) {
        int[] count = new int[26];
        for (int i = 0; i < w.length(); i++) count[w.charAt(i) - 'a']++;
        String key = "";
        for (int c : count) key += c + ",";
        if (!groups.containsKey(key)) groups.put(key, new ArrayList<>());
        groups.get(key).add(w);
    }
    return new ArrayList<>(groups.values());
}`, { after: 1, timeNote: 'O(n × k), where k is the word length' });
W('top-k-frequent', 'Count, then sort', 'n log n', 'n', 'Sorting orders everything, although only k items are needed.', `
static int[] topK(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.put(x, count.getOrDefault(x, 0) + 1);
    List<Integer> keys = new ArrayList<>(count.keySet());
    keys.sort((a, b) -> count.get(b) - count.get(a));
    int[] result = new int[k];
    for (int i = 0; i < k; i++) result[i] = keys.get(i);
    return result;
}`, { fit: 1 });
W('top-k-frequent', 'Heap of size k', 'n', 'n', 'Keep only the k most frequent. The weakest one is at the root and leaves first.', `
static int[] topK(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.put(x, count.getOrDefault(x, 0) + 1);
    PriorityQueue<Integer> heap = new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
    for (int x : count.keySet()) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    int[] result = new int[k];
    for (int i = k - 1; i >= 0; i--) result[i] = heap.poll();
    return result;
}`, { timeNote: 'O(n log k)' });
W('encode-decode', 'Escape the separator', 'n', 'n', 'End each word with ; and put / before any special character. Works, but every character must be checked.', `
static String encode(List<String> words) {
    StringBuilder text = new StringBuilder();
    for (String w : words) {
        for (int i = 0; i < w.length(); i++) {
            char c = w.charAt(i);
            if (c == '/' || c == ';') text.append("/");
            text.append(c);
        }
        text.append(";");
    }
    return text.toString();
}

static List<String> decode(String s) {
    List<String> words = new ArrayList<>();
    String word = "";
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (c == ';') {
            words.add(word);
            word = "";
        } else {
            if (c == '/') i++;
            word += s.charAt(i);
        }
    }
    return words;
}`, { differs: 1 });
W('product-except-self', 'Multiply the others each time', 'n²', '1', 'Every answer repeats almost the same multiplications.', `
static int[] products(int[] nums) {
    int[] result = new int[nums.length];
    for (int i = 0; i < nums.length; i++) {
        result[i] = 1;
        for (int j = 0; j < nums.length; j++) {
            if (j != i) result[i] = result[i] * nums[j];
        }
    }
    return result;
}`, { lab: 'n', spaceNote: 'O(1) without the output array' });
W('product-except-self', 'Left and right arrays', 'n', 'n', 'Store the product of everything before and after each index. Easy to understand, two extra arrays.', `
static int[] products(int[] nums) {
    int n = nums.length;
    int[] left = new int[n], right = new int[n], result = new int[n];
    left[0] = 1;
    right[n - 1] = 1;
    for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
    for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
    for (int i = 0; i < n; i++) result[i] = left[i] * right[i];
    return result;
}`);
W('valid-sudoku', 'Compare each cell with all others', '1', '1', 'For each digit, scan the whole board for a clash. 81 × 81 checks.', `
static boolean isValid(String[] board) {
    for (int i = 0; i < 81; i++) {
        int r = i / 9, c = i % 9;
        if (board[r].charAt(c) == '.') continue;
        for (int j = i + 1; j < 81; j++) {
            int r2 = j / 9, c2 = j % 9;
            if (board[r].charAt(c) != board[r2].charAt(c2)) continue;
            if (r == r2 || c == c2 || (r / 3 == r2 / 3 && c / 3 == c2 / 3)) return false;
        }
    }
    return true;
}`, { long: 1, timeNote: 'O(1) for a fixed board, but O(n⁴) for a general n × n board' });
W('valid-sudoku', 'A set of seen marks', '1', '1', 'Write marks like “r0-5” into one set. The easiest version to write.', `
static boolean isValid(String[] board) {
    Set<String> seen = new HashSet<>();
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            char ch = board[r].charAt(c);
            if (ch == '.') continue;
            String row = "r" + r + ch, col = "c" + c + ch, box = "b" + (r / 3 * 3 + c / 3) + ch;
            if (seen.contains(row) || seen.contains(col) || seen.contains(box)) return false;
            seen.add(row);
            seen.add(col);
            seen.add(box);
        }
    }
    return true;
}`);
W('longest-consecutive', 'Search the array for each next number', 'n³', '1', 'For every number, look for x + 1, x + 2 and so on by scanning everything.', `
static int longest(int[] nums) {
    int best = 0;
    for (int x : nums) {
        int length = 1;
        while (has(nums, x + length)) length++;
        best = Math.max(best, length);
    }
    return best;
}

static boolean has(int[] nums, int target) {
    for (int x : nums) {
        if (x == target) return true;
    }
    return false;
}`);
W('longest-consecutive', 'Sort first', 'n log n', '1', 'Runs become neighbours. Remember to skip equal numbers.', `
static int longest(int[] nums) {
    if (nums.length == 0) return 0;
    Arrays.sort(nums);
    int best = 1, length = 1;
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] == nums[i - 1]) continue;
        if (nums[i] == nums[i - 1] + 1) length++;
        else length = 1;
        best = Math.max(best, length);
    }
    return best;
}`, { b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = (i * 37) % 257; longest(a);' });

/* ---- 2. Two pointers and sliding window ---- */
W('valid-palindrome', 'Clean, reverse, compare', 'n', 'n', 'The easiest to write. It builds two extra strings.', `
static boolean isPalindrome(String s) {
    StringBuilder clean = new StringBuilder();
    for (int i = 0; i < s.length(); i++) {
        char c = Character.toLowerCase(s.charAt(i));
        if (Character.isLetterOrDigit(c)) clean.append(c);
    }
    String forward = clean.toString();
    String backward = clean.reverse().toString();
    return forward.equals(backward);
}`);
W('two-pointers', 'Try every pair', 'n²', '1', 'Ignores that the array is sorted.', `
static int[] pairSum(int[] a, int target) {
    for (int i = 0; i < a.length; i++) {
        for (int j = i + 1; j < a.length; j++) {
            if (a[i] + a[j] == target) return new int[]{i, j};
        }
    }
    return new int[]{-1, -1};
}`);
W('two-pointers', 'Binary search the partner', 'n log n', '1', 'Uses the sorted order, one search per item.', `
static int[] pairSum(int[] a, int target) {
    for (int i = 0; i < a.length; i++) {
        int need = target - a[i], lo = i + 1, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == need) return new int[]{i, mid};
            if (a[mid] < need) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return new int[]{-1, -1};
}`);
W('three-sum', 'Three loops', 'n³', '1', 'Try every triple. Sorting first only helps to skip duplicates.', `
static List<List<Integer>> threeSum(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> result = new ArrayList<>();
    for (int i = 0; i < a.length; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        for (int j = i + 1; j < a.length; j++) {
            if (j > i + 1 && a[j] == a[j - 1]) continue;
            for (int k = j + 1; k < a.length; k++) {
                if (k > j + 1 && a[k] == a[k - 1]) continue;
                if (a[i] + a[j] + a[k] == 0) result.add(Arrays.asList(a[i], a[j], a[k]));
            }
        }
    }
    return result;
}`);
W('three-sum', 'Fix one, hash the rest', 'n²', 'n', 'Two Sum with a set for each fixed number. Same speed as two pointers, more memory.', `
static List<List<Integer>> threeSum(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> result = new ArrayList<>();
    for (int i = 0; i < a.length; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        Set<Integer> seen = new HashSet<>();
        for (int j = i + 1; j < a.length; j++) {
            int need = -a[i] - a[j];
            if (seen.contains(need)) {
                result.add(Arrays.asList(a[i], need, a[j]));
                while (j + 1 < a.length && a[j] == a[j + 1]) j++;
            }
            seen.add(a[j]);
        }
    }
    return result;
}`);
W('container-water', 'Try every pair of walls', 'n²', '1', 'Most of these pairs can never win, and two pointers skip them.', `
static int maxArea(int[] height) {
    int best = 0;
    for (int i = 0; i < height.length; i++) {
        for (int j = i + 1; j < height.length; j++) {
            best = Math.max(best, (j - i) * Math.min(height[i], height[j]));
        }
    }
    return best;
}`);
W('trapping-rain', 'Search both sides for each bar', 'n²', '1', 'For every bar, find the tallest wall on each side again.', `
static int trap(int[] h) {
    int water = 0;
    for (int i = 0; i < h.length; i++) {
        int left = 0, right = 0;
        for (int j = 0; j <= i; j++) left = Math.max(left, h[j]);
        for (int j = i; j < h.length; j++) right = Math.max(right, h[j]);
        water += Math.min(left, right) - h[i];
    }
    return water;
}`);
W('trapping-rain', 'Store the tallest walls', 'n', 'n', 'Work out the two maximums once and keep them in arrays. The easiest fast version.', `
static int trap(int[] h) {
    int n = h.length, water = 0;
    int[] left = new int[n], right = new int[n];
    left[0] = h[0];
    right[n - 1] = h[n - 1];
    for (int i = 1; i < n; i++) left[i] = Math.max(left[i - 1], h[i]);
    for (int i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], h[i]);
    for (int i = 0; i < n; i++) water += Math.min(left[i], right[i]) - h[i];
    return water;
}`);
W('best-time-stock', 'Try every buy and sell day', 'n²', '1', 'For each buying day, all later days are checked.', `
static int maxProfit(int[] prices) {
    int best = 0;
    for (int buy = 0; buy < prices.length; buy++) {
        for (int sell = buy + 1; sell < prices.length; sell++) {
            best = Math.max(best, prices[sell] - prices[buy]);
        }
    }
    return best;
}`);
W('sliding-window', 'Check every substring', 'n³', 'n', 'Choose a start and an end, then check the piece for repeats from scratch.', `
static int longestUnique(String s) {
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        for (int j = i; j < s.length(); j++) {
            if (unique(s, i, j)) best = Math.max(best, j - i + 1);
        }
    }
    return best;
}

static boolean unique(String s, int from, int to) {
    Set<Character> seen = new HashSet<>();
    for (int i = from; i <= to; i++) {
        if (seen.contains(s.charAt(i))) return false;
        seen.add(s.charAt(i));
    }
    return true;
}`);
W('sliding-window', 'Grow from every start', 'n²', 'n', 'Stop at the first repeat, so each start needs one scan.', `
static int longestUnique(String s) {
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        Set<Character> seen = new HashSet<>();
        for (int j = i; j < s.length(); j++) {
            if (seen.contains(s.charAt(j))) break;
            seen.add(s.charAt(j));
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}`);
W('sliding-window', 'Window with a set', 'n', 'n', 'Remove letters from the left until the repeat is gone. The easiest window to remember.', `
static int longestUnique(String s) {
    Set<Character> inside = new HashSet<>();
    int best = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        while (inside.contains(s.charAt(right))) {
            inside.remove(s.charAt(left));
            left++;
        }
        inside.add(s.charAt(right));
        best = Math.max(best, right - left + 1);
    }
    return best;
}`);
W('char-replacement', 'Grow from every start', 'n²', '1', 'Count letters again for every starting point.', `
static int longest(String s, int k) {
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        int[] count = new int[26];
        int most = 0;
        for (int j = i; j < s.length(); j++) {
            int c = s.charAt(j) - 'A';
            count[c]++;
            most = Math.max(most, count[c]);
            if (j - i + 1 - most <= k) best = Math.max(best, j - i + 1);
        }
    }
    return best;
}`);
W('permutation-in-string', 'Sort every window', 'n', '1', 'Cut out each piece, sort it and compare. The letters in the overlap are sorted again every time.', `
static boolean contains(String p, String s) {
    char[] want = p.toCharArray();
    Arrays.sort(want);
    for (int i = 0; i + p.length() <= s.length(); i++) {
        char[] piece = s.substring(i, i + p.length()).toCharArray();
        Arrays.sort(piece);
        if (Arrays.equals(want, piece)) return true;
    }
    return false;
}`, { timeNote: 'O(n × k log k), where k is the length of p' });
W('min-window', 'Grow from every start', 'n²', '1', 'For each start, extend until all letters are covered.', `
static String minWindow(String s, String t) {
    String best = "";
    for (int i = 0; i < s.length(); i++) {
        int[] need = new int[128];
        for (int k = 0; k < t.length(); k++) need[t.charAt(k)]++;
        int missing = t.length();
        for (int j = i; j < s.length(); j++) {
            if (need[s.charAt(j)] > 0) missing--;
            need[s.charAt(j)]--;
            if (missing == 0) {
                if (best.equals("") || j - i + 1 < best.length()) best = s.substring(i, j + 1);
                break;
            }
        }
    }
    return best;
}`, { b: 'minWindow("A".repeat(N), "B");' });

/* ---- 3. Stack and binary search ---- */
W('valid-parentheses', 'Keep removing pairs', 'n²', 'n', 'Delete (), [] and {} until nothing changes. Each round copies the whole text.', `
static boolean isValid(String s) {
    int before = -1;
    while (s.length() != before) {
        before = s.length();
        s = s.replace("()", "").replace("[]", "").replace("{}", "");
    }
    return s.equals("");
}`, { b: 'isValid("(".repeat(N / 2) + ")".repeat(N / 2));', ns: [8, 16, 32, 64, 128], lab: '1', spaceNote: 'O(n) for the copied Strings (the chart does not count Strings)' });
W('min-stack', 'Search the stack each time', 'n', '1', 'push and pop are simple, but getMin looks at every value.', `
static class MinStack {
    Deque<Integer> values = new ArrayDeque<>();

    void push(int x) {
        values.push(x);
    }

    void pop() {
        values.pop();
    }

    int getMin() {
        int min = Integer.MAX_VALUE;
        for (int x : values) min = Math.min(min, x);
        return min;
    }
}`, { per: 'per getMin' });
W('rpn', 'Recursion from the right', 'n', 'n', 'The last token is the final operator. Read its right side, then its left. The call stack replaces your stack.', `
static int next;

static int evaluate(String[] tokens) {
    next = tokens.length - 1;
    return read(tokens);
}

static int read(String[] tokens) {
    String t = tokens[next--];
    if (!"+-*/".contains(t)) return Integer.parseInt(t);
    int b = read(tokens);
    int a = read(tokens);
    if (t.equals("+")) return a + b;
    if (t.equals("-")) return a - b;
    if (t.equals("*")) return a * b;
    return a / b;
}`, { after: 1, b: 'String[] t = new String[2 * N + 1]; for (int i = 0; i <= N; i++) t[i] = "1"; for (int i = N + 1; i <= 2 * N; i++) t[i] = "+"; evaluate(t);' });
W('monotonic-stack', 'Look ahead from each day', 'n²', '1', 'Each day scans forward until it finds a warmer one.', `
static int[] daysToWait(int[] temp) {
    int[] wait = new int[temp.length];
    for (int i = 0; i < temp.length; i++) {
        for (int j = i + 1; j < temp.length; j++) {
            if (temp[j] > temp[i]) {
                wait[i] = j - i;
                break;
            }
        }
    }
    return wait;
}`, { lab: 'n', spaceNote: 'O(1) without the output array' });
W('car-fleet', 'Pick the nearest car each time', 'n²', 'n', 'Search for the next car in front again and again, in place of sorting once.', `
static int fleets(int target, int[] position, int[] speed) {
    int n = position.length, fleets = 0;
    boolean[] done = new boolean[n];
    double slowest = 0;
    for (int round = 0; round < n; round++) {
        int near = -1;
        for (int i = 0; i < n; i++) {
            if (!done[i] && (near == -1 || position[i] > position[near])) near = i;
        }
        done[near] = true;
        double time = (double) (target - position[near]) / speed[near];
        if (time > slowest) {
            fleets++;
            slowest = time;
        }
    }
    return fleets;
}`);
W('binary-search', 'Look at every item', 'n', '1', 'Works on any array, but ignores that this one is sorted.', `
static int search(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] == target) return i;
    }
    return -1;
}`);
W('binary-search', 'Recursive halving', 'log n', 'log n', 'The same idea as a recursive function. One stack frame per halving.', `
static int search(int[] nums, int target) {
    return find(nums, target, 0, nums.length - 1);
}

static int find(int[] nums, int target, int lo, int hi) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) return find(nums, target, mid + 1, hi);
    return find(nums, target, lo, mid - 1);
}`);
W('search-matrix', 'Look at every cell', 'n', '1', 'Ignores the order completely.', `
static boolean search(int[][] m, int target) {
    for (int[] row : m) {
        for (int x : row) {
            if (x == target) return true;
        }
    }
    return false;
}`, { timeNote: 'O(rows × cols)' });
W('search-matrix', 'Staircase from the top right', 'n', '1', 'Too big: go left. Too small: go down. Easy to write, and it also works when only rows and columns are sorted.', `
static boolean search(int[][] m, int target) {
    int r = 0, c = m[0].length - 1;
    while (r < m.length && c >= 0) {
        if (m[r][c] == target) return true;
        if (m[r][c] > target) c--;
        else r++;
    }
    return false;
}`, { timeNote: 'O(rows + cols)' });
W('koko', 'Try speeds 1, 2, 3, …', 'n', '1', 'Correct, but a pile of a billion would need a billion tries.', `
static int minSpeed(int[] piles, int hours) {
    int speed = 1;
    while (true) {
        int needed = 0;
        for (int p : piles) needed += (p + speed - 1) / speed;
        if (needed <= hours) return speed;
        speed++;
    }
}`, { timeNote: 'O(n × m), where m is the largest pile. The chart keeps m fixed' });
W('find-min-rotated', 'Look at every item', 'n', '1', 'Always works, and wastes the sorted order.', `
static int findMin(int[] nums) {
    int min = nums[0];
    for (int x : nums) min = Math.min(min, x);
    return min;
}`);
W('search-rotated', 'Look at every item', 'n', '1', 'Simple, but the question asks for O(log n).', `
static int search(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] == target) return i;
    }
    return -1;
}`);
W('search-rotated', 'Find the start, then search', 'log n', '1', 'Two easy binary searches: first the smallest item, then a normal search shifted by it.', `
static int search(int[] nums, int target) {
    int n = nums.length, lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int shift = lo;
    lo = 0;
    hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int real = (mid + shift) % n;
        if (nums[real] == target) return real;
        if (nums[real] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`);
W('time-map', 'Walk back from the newest', 'n', '1', 'Easy, and quick for recent times. Slow when you ask about the distant past.', `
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
        for (int i = t.size() - 1; i >= 0; i--) {
            if (t.get(i) <= time) return values.get(key).get(i);
        }
        return "";
    }
}`, { per: 'per get', b: 'TimeMap m = new TimeMap(); for (int i = 0; i < N; i++) m.set("k", "v", i); m.get("k", -1);' });

/* ---- 4. Linked list ---- */
W('reverse-list', 'Copy to a list', 'n', 'n', 'Save all nodes in a list, then link them backwards.', `
static Node reverse(Node head) {
    List<Node> nodes = new ArrayList<>();
    Node cur = head;
    while (cur != null) {
        nodes.add(cur);
        cur = cur.next;
    }
    for (int i = nodes.size() - 1; i > 0; i--) nodes.get(i).next = nodes.get(i - 1);
    nodes.get(0).next = null;
    return nodes.get(nodes.size() - 1);
}`);
W('reverse-list', 'Recursion', 'n', 'n', 'Reverse the rest, then make the next node point back to me. Short, but one frame per node.', `
static Node reverse(Node head) {
    if (head == null || head.next == null) return head;
    Node last = reverse(head.next);
    head.next.next = head;
    head.next = null;
    return last;
}`);
W('cycle', 'Remember visited nodes', 'n', 'n', 'The easiest to write. If a node is already in the set, you are going round.', `
static boolean hasCycle(Node head) {
    Set<Node> seen = new HashSet<>();
    Node cur = head;
    while (cur != null) {
        if (seen.contains(cur)) return true;
        seen.add(cur);
        cur = cur.next;
    }
    return false;
}`);
W('merge-two-lists', 'Collect and sort', 'n log n', 'n', 'Ignores that both lists are already sorted.', `
static Node merge(Node a, Node b) {
    List<Integer> all = new ArrayList<>();
    while (a != null) {
        all.add(a.val);
        a = a.next;
    }
    while (b != null) {
        all.add(b.val);
        b = b.next;
    }
    Collections.sort(all);
    Node dummy = new Node(0), tail = dummy;
    for (int x : all) {
        tail.next = new Node(x);
        tail = tail.next;
    }
    return dummy.next;
}`, { fit: 1 });
W('merge-two-lists', 'Recursion', 'n', 'n', 'The smaller head goes first, and the rest merges itself. Very short.', `
static Node merge(Node a, Node b) {
    if (a == null) return b;
    if (b == null) return a;
    if (a.val <= b.val) {
        a.next = merge(a.next, b);
        return a;
    }
    b.next = merge(a, b.next);
    return b;
}`);
W('reorder-list', 'Copy to a list, two pointers', 'n', 'n', 'A list gives you access from both ends. The easiest version.', `
static void reorder(Node head) {
    List<Node> nodes = new ArrayList<>();
    Node cur = head;
    while (cur != null) {
        nodes.add(cur);
        cur = cur.next;
    }
    int i = 0, j = nodes.size() - 1;
    while (i < j) {
        nodes.get(i).next = nodes.get(j);
        i++;
        if (i < j) nodes.get(j).next = nodes.get(i);
        j--;
    }
    nodes.get(i).next = null;
}`);
W('remove-nth', 'Count first, then remove', 'n', '1', 'Two passes. The easiest to get right.', `
static Node removeNth(Node head, int n) {
    int length = 0;
    Node cur = head;
    while (cur != null) {
        length++;
        cur = cur.next;
    }
    Node dummy = new Node(0, head);
    Node before = dummy;
    for (int i = 0; i < length - n; i++) before = before.next;
    before.next = before.next.next;
    return dummy.next;
}`);
W('copy-random-list', 'Search the position each time', 'n²', 'n', 'Without a map, you must count how far each random target is from the head.', `
static Node copy(Node head) {
    List<Node> old = new ArrayList<>(), fresh = new ArrayList<>();
    Node cur = head;
    while (cur != null) {
        old.add(cur);
        fresh.add(new Node(cur.val));
        cur = cur.next;
    }
    for (int i = 0; i < old.size(); i++) {
        if (i + 1 < old.size()) fresh.get(i).next = fresh.get(i + 1);
        for (int j = 0; j < old.size(); j++) {
            if (old.get(j) == old.get(i).random) fresh.get(i).random = fresh.get(j);
        }
    }
    return fresh.get(0);
}`);
W('copy-random-list', 'Weave the copies in', 'n', '1', 'Put each copy right after its original. Then original.next is the map. No extra memory apart from the copies.', `
static Node copy(Node head) {
    Node cur = head;
    while (cur != null) {
        Node c = new Node(cur.val);
        c.next = cur.next;
        cur.next = c;
        cur = c.next;
    }
    cur = head;
    while (cur != null) {
        if (cur.random != null) cur.next.random = cur.random.next;
        cur = cur.next.next;
    }
    Node result = head.next;
    cur = head;
    while (cur != null) {
        Node c = cur.next;
        cur.next = c.next;
        if (c.next != null) c.next = c.next.next;
        cur = cur.next;
    }
    return result;
}`, { after: 1, lab: 'n', spaceNote: 'O(1) without the copied list' });
W('add-two-numbers', 'Convert to numbers', 'n', 'n', 'Works only for short lists. Longer numbers overflow, which is the reason the question uses lists.', `
static Node add(Node a, Node b) {
    long sum = value(a) + value(b);
    Node dummy = new Node(0), tail = dummy;
    do {
        tail.next = new Node((int) (sum % 10));
        tail = tail.next;
        sum = sum / 10;
    } while (sum > 0);
    return dummy.next;
}

static long value(Node node) {
    long result = 0, place = 1;
    while (node != null) {
        result += node.val * place;
        place = place * 10;
        node = node.next;
    }
    return result;
}`, { ns: [2, 4, 6, 8, 12], b: 'Node head = null; for (int i = 0; i < N; i++) head = new Node(1, head); add(head, null);' });
W('add-two-numbers', 'Recursion', 'n', 'n', 'Add one digit, pass the carry to the next call.', `
static Node add(Node a, Node b) {
    return digits(a, b, 0);
}

static Node digits(Node a, Node b, int carry) {
    if (a == null && b == null && carry == 0) return null;
    int sum = carry;
    if (a != null) sum += a.val;
    if (b != null) sum += b.val;
    Node rest = digits(a == null ? null : a.next, b == null ? null : b.next, sum / 10);
    return new Node(sum % 10, rest);
}`, { after: 1 });
W('find-duplicate', 'Compare every pair', 'n²', '1', 'No extra memory, but slow.', `
static int findDuplicate(int[] nums) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] == nums[j]) return nums[i];
        }
    }
    return -1;
}`, { b: 'int[] a = new int[N + 1]; for (int i = 0; i < N; i++) a[i] = i + 1; a[N] = N; findDuplicate(a);' });
W('find-duplicate', 'Remember in a set', 'n', 'n', 'The easiest version, when extra memory is allowed.', `
static int findDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (seen.contains(x)) return x;
        seen.add(x);
    }
    return -1;
}`);
W('find-duplicate', 'Binary search the value', 'n log n', '1', 'If more than mid numbers are ≤ mid, the duplicate is in the lower half.', `
static int findDuplicate(int[] nums) {
    int lo = 1, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2, count = 0;
        for (int x : nums) {
            if (x <= mid) count++;
        }
        if (count > mid) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`);
W('lru', 'A plain list', 'n', 'n', 'Newest at the end. Every get and put must search the list, and removing shifts the items after it.', `
static class LRUCache {
    int capacity;
    List<int[]> items = new ArrayList<>();

    LRUCache(int capacity) {
        this.capacity = capacity;
    }

    int get(int key) {
        for (int i = 0; i < items.size(); i++) {
            int[] item = items.get(i);
            if (item[0] == key) {
                items.remove(i);
                items.add(item);
                return item[1];
            }
        }
        return -1;
    }

    void put(int key, int val) {
        for (int i = 0; i < items.size(); i++) {
            if (items.get(i)[0] == key) {
                items.remove(i);
                break;
            }
        }
        if (items.size() == capacity) items.remove(0);
        items.add(new int[]{key, val});
    }
}`, { per: 'per operation', lab: '1', noNode: 1 });
W('merge-k-lists', 'Collect and sort', 'n log n', 'n', 'Throws away the sorted order of the lists.', `
static Node mergeAll(Node[] lists) {
    List<Integer> all = new ArrayList<>();
    for (Node head : lists) {
        Node cur = head;
        while (cur != null) {
            all.add(cur.val);
            cur = cur.next;
        }
    }
    Collections.sort(all);
    Node dummy = new Node(0), tail = dummy;
    for (int x : all) {
        tail.next = new Node(x);
        tail = tail.next;
    }
    return dummy.next;
}`, { fit: 1 });
W('merge-k-lists', 'Merge one list at a time', 'n', '1', 'Uses Merge Two Lists. The early nodes are walked over again for every new list.', `
static Node mergeAll(Node[] lists) {
    Node result = null;
    for (Node head : lists) result = merge(result, head);
    return result;
}

static Node merge(Node a, Node b) {
    Node dummy = new Node(0), tail = dummy;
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
}`, { timeNote: 'O(n × k). The chart keeps k = 2' });
W('merge-k-lists', 'Merge in pairs', 'n', '1', 'Like merge sort: halve the number of lists each round. Same speed as the heap, without a heap.', `
static Node mergeAll(Node[] lists) {
    int count = lists.length;
    while (count > 1) {
        int kept = 0;
        for (int i = 0; i < count; i += 2) {
            lists[kept++] = merge(lists[i], i + 1 < count ? lists[i + 1] : null);
        }
        count = kept;
    }
    return lists[0];
}

static Node merge(Node a, Node b) {
    Node dummy = new Node(0), tail = dummy;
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
}`, { after: 1, timeNote: 'O(n log k). The chart keeps k = 2' });

/* ---- 5. Trees ---- */
W('invert-tree', 'Level by level with a queue', 'n', 'n', 'Visit every node and swap its children. No recursion, so no stack overflow on deep trees.', `
static Node invert(Node root) {
    Queue<Node> queue = new ArrayDeque<>();
    if (root != null) queue.offer(root);
    while (!queue.isEmpty()) {
        Node node = queue.poll();
        Node temp = node.left;
        node.left = node.right;
        node.right = temp;
        if (node.left != null) queue.offer(node.left);
        if (node.right != null) queue.offer(node.right);
    }
    return root;
}`, { after: 1, lab: '1', spaceNote: 'O(w), the widest level' });
W('tree-depth', 'Count levels with a queue', 'n', 'n', 'BFS: every round removes one full level.', `
static int depth(Node root) {
    Queue<Node> queue = new ArrayDeque<>();
    if (root != null) queue.offer(root);
    int levels = 0;
    while (!queue.isEmpty()) {
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            Node node = queue.poll();
            if (node.left != null) queue.offer(node.left);
            if (node.right != null) queue.offer(node.right);
        }
        levels++;
    }
    return levels;
}`, { after: 1, lab: '1', spaceNote: 'O(w), the widest level' });
W('diameter', 'Measure heights at every node', 'n²', 'n', 'Calls height() again for every node, so lower nodes are measured many times.', `
static int height(Node node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}

static int diameter(Node root) {
    if (root == null) return 0;
    int here = height(root.left) + height(root.right);
    return Math.max(here, Math.max(diameter(root.left), diameter(root.right)));
}`, { spaceNote: 'O(h), the height' });
W('balanced-tree', 'Measure heights at every node', 'n²', 'n', 'Reads like the definition, but repeats the height work at every level.', `
static int height(Node node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}

static boolean isBalanced(Node root) {
    if (root == null) return true;
    if (Math.abs(height(root.left) - height(root.right)) > 1) return false;
    return isBalanced(root.left) && isBalanced(root.right);
}`, { b: 'Node[] a = new Node[N + 1]; for (int i = N; i > 0; i--) a[i] = new Node(i, 2 * i <= N ? a[2 * i] : null, 2 * i + 1 <= N ? a[2 * i + 1] : null); isBalanced(a[1]);', ns: [7, 15, 31, 63, 127], labT: 'n log n', timeNote: 'O(n²) on a skewed tree, O(n log n) on a balanced one (the chart shows a balanced one)', lab: 'log n', spaceNote: 'O(h), the height' });
W('subtree', 'Write both trees as text', 'n', 'n', 'Turn each tree into a string and look for one inside the other. The commas and # marks matter.', `
static void write(Node node, StringBuilder text) {
    if (node == null) {
        text.append(",#");
        return;
    }
    text.append(",").append(node.val);
    write(node.left, text);
    write(node.right, text);
}

static boolean isSubtree(Node root, Node sub) {
    StringBuilder a = new StringBuilder(), b = new StringBuilder();
    write(root, a);
    write(sub, b);
    return a.toString().contains(b.toString());
}`, { after: 1, timeNote: 'O(n + m) when the text search is linear, as with KMP. Built-in searches can be slower at worst' });
W('lca-bst', 'Search both sides', 'n', 'n', 'Works in any binary tree, but ignores the order of a search tree.', `
static Node lca(Node root, int p, int q) {
    if (root == null || root.val == p || root.val == q) return root;
    Node left = lca(root.left, p, q);
    Node right = lca(root.right, p, q);
    if (left != null && right != null) return root;
    return left != null ? left : right;
}`, { b: 'Node root = new Node(N); Node t = root; for (int i = N - 1; i > 0; i--) { t.left = new Node(i); t = t.left; } lca(root, 0, -1);' });
W('lca-bst', 'Recursion in one direction', 'n', 'n', 'The same walk as the loop, with one frame per level.', `
static Node lca(Node root, int p, int q) {
    if (p < root.val && q < root.val) return lca(root.left, p, q);
    if (p > root.val && q > root.val) return lca(root.right, p, q);
    return root;
}`, { b: 'Node root = new Node(N); Node t = root; for (int i = N - 1; i > 0; i--) { t.left = new Node(i); t = t.left; } lca(root, 1, 1);', timeNote: 'O(h), the height', spaceNote: 'O(h), the height' });
W('level-order', 'Recursion with the depth', 'n', 'n', 'DFS also works: carry the depth, and add each value to the list for that depth.', `
static List<List<Integer>> levels(Node root) {
    List<List<Integer>> result = new ArrayList<>();
    visit(root, 0, result);
    return result;
}

static void visit(Node node, int depth, List<List<Integer>> result) {
    if (node == null) return;
    if (depth == result.size()) result.add(new ArrayList<>());
    result.get(depth).add(node.val);
    visit(node.left, depth + 1, result);
    visit(node.right, depth + 1, result);
}`, { after: 1 });
W('right-side-view', 'Last node of each level', 'n', 'n', 'Level order with a queue. Keep only the last value of every round.', `
static List<Integer> rightView(Node root) {
    List<Integer> view = new ArrayList<>();
    Queue<Node> queue = new ArrayDeque<>();
    if (root != null) queue.offer(root);
    while (!queue.isEmpty()) {
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            Node node = queue.poll();
            if (i == size - 1) view.add(node.val);
            if (node.left != null) queue.offer(node.left);
            if (node.right != null) queue.offer(node.right);
        }
    }
    return view;
}`, { spaceNote: 'O(w), the widest level, plus the answer' });
W('validate-bst', 'Check whole subtrees at every node', 'n²', 'n', 'For each node, walk everything on its left and right again.', `
static boolean valid(Node node, long low, long high) {
    if (node == null) return true;
    if (!all(node.left, low, node.val) || !all(node.right, node.val, high)) return false;
    return valid(node.left, low, high) && valid(node.right, low, high);
}

static boolean all(Node node, long low, long high) {
    if (node == null) return true;
    if (node.val <= low || node.val >= high) return false;
    return all(node.left, low, high) && all(node.right, low, high);
}`, { spaceNote: 'O(h), the height' });
W('validate-bst', 'In-order list must be sorted', 'n', 'n', 'Read left, node, right into a list. In a valid search tree it is strictly increasing.', `
static boolean valid(Node node, long low, long high) {
    List<Integer> values = new ArrayList<>();
    collect(node, values);
    for (int i = 1; i < values.size(); i++) {
        if (values.get(i) <= values.get(i - 1)) return false;
    }
    return true;
}

static void collect(Node node, List<Integer> values) {
    if (node == null) return;
    collect(node.left, values);
    values.add(node.val);
    collect(node.right, values);
}`);
W('kth-smallest-bst', 'Collect everything and sort', 'n log n', 'n', 'Treats the search tree like a random pile of numbers.', `
static int kthSmallest(Node root, int k) {
    List<Integer> values = new ArrayList<>();
    collect(root, values);
    Collections.sort(values);
    return values.get(k - 1);
}

static void collect(Node node, List<Integer> values) {
    if (node == null) return;
    values.add(node.val);
    collect(node.left, values);
    collect(node.right, values);
}`, { fit: 1 });
W('kth-smallest-bst', 'In-order into a list', 'n', 'n', 'In-order is already sorted, so no sort is needed. Easiest to write, but it always visits the whole tree.', `
static int kthSmallest(Node root, int k) {
    List<Integer> values = new ArrayList<>();
    collect(root, values);
    return values.get(k - 1);
}

static void collect(Node node, List<Integer> values) {
    if (node == null) return;
    collect(node.left, values);
    values.add(node.val);
    collect(node.right, values);
}`);
W('build-tree', 'Search for the root each time', 'n²', 'n', 'Without the map, each root is found by scanning the inorder array.', `
static int next;

static Node build(int[] preorder, int[] inorder, int lo, int hi) {
    if (lo > hi) return null;
    Node root = new Node(preorder[next++]);
    int mid = lo;
    while (inorder[mid] != root.val) mid++;
    root.left = build(preorder, inorder, lo, mid - 1);
    root.right = build(preorder, inorder, mid + 1, hi);
    return root;
}

static Node buildTree(int[] preorder, int[] inorder) {
    next = 0;
    return build(preorder, inorder, 0, inorder.length - 1);
}`, { b: 'int[] p = new int[N], q = new int[N]; for (int i = 0; i < N; i++) { p[i] = N - 1 - i; q[i] = i; } buildTree(p, q);' });

/* ---- 6. Heap and backtracking ---- */
W('min-heap', 'Unsorted array', 'n', '1', 'push is instant, but pop must search for the smallest.', `
static class MinHeap {
    int[] a = new int[1024];
    int size = 0;

    void push(int x) {
        a[size++] = x;
    }

    int pop() {
        int small = 0;
        for (int i = 1; i < size; i++) {
            if (a[i] < a[small]) small = i;
        }
        int top = a[small];
        a[small] = a[--size];
        return top;
    }
}`, { per: 'per pop' });
W('min-heap', 'Sorted array', 'n', '1', 'pop is instant, but push must shift items to make room. A heap balances the two.', `
static class MinHeap {
    int[] a = new int[1024];
    int size = 0;

    void push(int x) {
        int i = size++;
        while (i > 0 && a[i - 1] < x) {
            a[i] = a[i - 1];
            i--;
        }
        a[i] = x;
    }

    int pop() {
        return a[--size];
    }
}`, { per: 'per push', b: 'MinHeap h = new MinHeap(); for (int i = N; i > 0; i--) h.push(i); h.push(N + 1);' });
W('kth-stream', 'Keep everything, sort each time', 'n log n', 'n', 'The list grows forever and is sorted again after every new number.', `
static class KthLargest {
    List<Integer> all = new ArrayList<>();
    int k;

    KthLargest(int k) { this.k = k; }

    int add(int x) {
        all.add(x);
        Collections.sort(all);
        return all.get(Math.max(0, all.size() - k));
    }
}`, { per: 'per add', lab: '1', ns: [8, 16, 32, 64], fit: 1 });
W('last-stone', 'Sort again every round', 'n²', 'n', 'Only one stone changes per round, yet the whole list is sorted again.', `
static int lastStone(int[] stones) {
    List<Integer> list = new ArrayList<>();
    for (int s : stones) list.add(s);
    while (list.size() > 1) {
        Collections.sort(list);
        int a = list.remove(list.size() - 1);
        int b = list.remove(list.size() - 1);
        if (a != b) list.add(a - b);
    }
    return list.isEmpty() ? 0 : list.get(0);
}`, { big: 'n² log n', fit: 1 });
W('k-closest', 'Sort all points', 'n log n', '1', 'The easiest version: sort by distance and take the first k.', `
static int[][] closest(int[][] points, int k) {
    Arrays.sort(points, (a, b) -> dist(b) - dist(a));
    int[][] result = new int[k][];
    for (int i = 0; i < k; i++) result[i] = points[points.length - k + i];
    return result;
}

static int dist(int[] p) {
    return p[0] * p[0] + p[1] * p[1];
}`, { b: 'int[][] p = new int[N][2]; for (int i = 0; i < N; i++) p[i][0] = (i * 37) % 257; closest(p, 2);' });
W('top-k', 'Sort everything', 'n log n', '1', 'One line of work. Fine for small inputs.', `
static int kthLargest(int[] nums, int k) {
    Arrays.sort(nums);
    return nums[nums.length - k];
}`, { b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = (i * 37) % 257; kthLargest(a, 3);' });
W('top-k', 'Quickselect', 'n', '1', 'Quick sort that continues only on the side with the answer. Fastest on average, slow with unlucky pivots.', `
static int kthLargest(int[] nums, int k) {
    int want = nums.length - k, lo = 0, hi = nums.length - 1;
    while (true) {
        int pivot = nums[hi], place = lo;
        for (int i = lo; i < hi; i++) {
            if (nums[i] < pivot) {
                int temp = nums[i];
                nums[i] = nums[place];
                nums[place] = temp;
                place++;
            }
        }
        nums[hi] = nums[place];
        nums[place] = pivot;
        if (place == want) return pivot;
        if (place < want) lo = place + 1;
        else hi = place - 1;
    }
}`, { after: 1, fit: 1, b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = (i * 37) % 257; kthLargest(a, 3);', timeNote: 'O(n) on average, O(n²) at worst' });
W('task-scheduler', 'Simulate with a heap', 'n', '1', 'Each round of gap + 1 slots takes the most frequent tasks left. Longer, but it shows the real schedule.', `
static int leastTime(char[] tasks, int gap) {
    int[] count = new int[26];
    for (char t : tasks) count[t - 'A']++;
    PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
    for (int c : count) {
        if (c > 0) heap.offer(c);
    }
    int time = 0;
    while (!heap.isEmpty()) {
        List<Integer> left = new ArrayList<>();
        int used = 0;
        for (int i = 0; i <= gap && !heap.isEmpty(); i++) {
            int c = heap.poll();
            used++;
            if (c > 1) left.add(c - 1);
        }
        for (int c : left) heap.offer(c);
        time += heap.isEmpty() ? used : gap + 1;
    }
    return time;
}`);
W('median-stream', 'Sort on every question', 'n log n', '1', 'Adding is instant, but each median sorts the list again.', `
static class MedianFinder {
    List<Integer> all = new ArrayList<>();

    void add(int x) {
        all.add(x);
    }

    double median() {
        Collections.sort(all);
        int n = all.size();
        if (n % 2 == 1) return all.get(n / 2);
        return (all.get(n / 2 - 1) + all.get(n / 2)) / 2.0;
    }
}`, { per: 'per median', fit: 1, b: 'MedianFinder m = new MedianFinder(); for (int i = 0; i < N; i++) m.add((i * 37) % 257); m.median();' });
W('median-stream', 'Insert in the right place', 'n', '1', 'Keep the list sorted. Finding the place is quick, but shifting items is O(n).', `
static class MedianFinder {
    List<Integer> all = new ArrayList<>();

    void add(int x) {
        int lo = 0, hi = all.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (all.get(mid) < x) lo = mid + 1;
            else hi = mid;
        }
        all.add(lo, x);
    }

    double median() {
        int n = all.size();
        if (n % 2 == 1) return all.get(n / 2);
        return (all.get(n / 2 - 1) + all.get(n / 2)) / 2.0;
    }
}`, { per: 'per add', b: 'MedianFinder m = new MedianFinder(); for (int i = N; i > 0; i--) m.add(i); m.add(0);', ns: [16, 32, 64, 128, 256], fit: 1 });
W('subsets', 'Count in binary', '2ⁿ', '2ⁿ', 'Numbers from 0 to 2ⁿ − 1 are all the yes/no choices. Bit i says whether item i is taken.', `
static List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    for (int mask = 0; mask < (1 << nums.length); mask++) {
        List<Integer> pick = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            if ((mask & (1 << i)) != 0) pick.add(nums[i]);
        }
        result.add(pick);
    }
    return result;
}`, { after: 1, timeNote: 'O(n × 2ⁿ)', spaceNote: 'O(n × 2ⁿ) for the output' });
W('subsets', 'Double the list', '2ⁿ', '2ⁿ', 'For each number, copy every subset so far and add the number. No recursion, and the easiest to write.', `
static List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    result.add(new ArrayList<>());
    for (int x : nums) {
        int size = result.size();
        for (int i = 0; i < size; i++) {
            List<Integer> next = new ArrayList<>(result.get(i));
            next.add(x);
            result.add(next);
        }
    }
    return result;
}`, { after: 1, timeNote: 'O(n × 2ⁿ)', spaceNote: 'O(n × 2ⁿ) for the output' });
W('combination-sum', 'Try everything, check at the end', '2ⁿ', 'n', 'Keeps adding without looking at the total until it goes over, and also builds the same set in many orders. Duplicates need a filter.', `
static List<List<Integer>> combinationSum(int[] nums, int target) {
    List<List<Integer>> result = new ArrayList<>();
    explore(nums, target, new ArrayList<>(), result);
    return result;
}

static void explore(int[] nums, int left, List<Integer> path, List<List<Integer>> result) {
    if (left < 0) return;
    if (left == 0) {
        boolean sorted = true;
        for (int i = 1; i < path.size(); i++) {
            if (path.get(i) < path.get(i - 1)) sorted = false;
        }
        if (sorted) result.add(new ArrayList<>(path));
        return;
    }
    for (int x : nums) {
        path.add(x);
        explore(nums, left - x, path, result);
        path.remove(path.size() - 1);
    }
}`, { big: 'kᵗ', fit: 1, ns: [2, 4, 6, 8, 10], spaceNote: 'O(t) without the output' });
W('combination-sum', 'Take it or leave it', '2ⁿ', 'n', 'Two choices at each step: use this number again, or move to the next one. The same template as Subsets.', `
static List<List<Integer>> combinationSum(int[] nums, int target) {
    List<List<Integer>> result = new ArrayList<>();
    explore(nums, 0, target, new ArrayList<>(), result);
    return result;
}

static void explore(int[] nums, int i, int left, List<Integer> path, List<List<Integer>> result) {
    if (left == 0) {
        result.add(new ArrayList<>(path));
        return;
    }
    if (i == nums.length || left < 0) return;
    path.add(nums[i]);
    explore(nums, i, left - nums[i], path, result);
    path.remove(path.size() - 1);
    explore(nums, i + 1, left, path, result);
}`, { big: 'kᵗ', fit: 1, ns: [4, 6, 8, 10, 12], spaceNote: 'O(t) without the output' });
W('permutations', 'Pick unused items', 'n!', 'n!', 'Build a path and mark which items are used. Easier to follow than swapping, with one extra array.', `
static void permute(int[] a, int start, List<String> result) {
    build(a, new boolean[a.length], new ArrayList<>(), result);
}

static void build(int[] a, boolean[] used, List<Integer> path, List<String> result) {
    if (path.size() == a.length) {
        result.add(show(path));
        return;
    }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.add(a[i]);
        build(a, used, path, result);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}

static String show(List<Integer> path) {
    String text = "[";
    for (int i = 0; i < path.size(); i++) {
        if (i > 0) text += ", ";
        text += path.get(i);
    }
    return text + "]";
}`, { timeNote: 'O(n × n!)', spaceNote: 'O(n × n!) for the output', ns: [2, 3, 4, 5, 6] });
W('word-search', 'With a visited grid', 'n', 'n', 'The same search with a separate boolean grid. Clearer, and the board is never changed.', `
static boolean find(char[][] b, boolean[][] used, String word, int r, int c, int i) {
    if (i == word.length()) return true;
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return false;
    if (used[r][c] || b[r][c] != word.charAt(i)) return false;
    used[r][c] = true;
    boolean ok = find(b, used, word, r + 1, c, i + 1) || find(b, used, word, r - 1, c, i + 1)
        || find(b, used, word, r, c + 1, i + 1) || find(b, used, word, r, c - 1, i + 1);
    used[r][c] = false;
    return ok;
}

static boolean exist(char[][] b, String word) {
    boolean[][] used = new boolean[b.length][b[0].length];
    for (int r = 0; r < b.length; r++) {
        for (int c = 0; c < b[0].length; c++) {
            if (find(b, used, word, r, c, 0)) return true;
        }
    }
    return false;
}`, { big: 'n × 3ᴸ', spaceNote: 'O(rows × cols)' });
W('palindrome-partition', 'Cut everywhere, check at the end', '2ⁿ', 'n', 'Makes all 2ⁿ⁻¹ ways to cut, and only then throws away the ones with a non-palindrome.', `
static List<List<String>> partition(String s) {
    List<List<String>> result = new ArrayList<>();
    explore(s, 0, new ArrayList<>(), result);
    return result;
}

static void explore(String s, int start, List<String> path, List<List<String>> result) {
    if (start == s.length()) {
        boolean ok = true;
        for (String piece : path) ok = ok && isPalindrome(piece);
        if (ok) result.add(new ArrayList<>(path));
        return;
    }
    for (int end = start + 1; end <= s.length(); end++) {
        path.add(s.substring(start, end));
        explore(s, end, path, result);
        path.remove(path.size() - 1);
    }
}

static boolean isPalindrome(String s) {
    for (int i = 0; i < s.length() / 2; i++) {
        if (s.charAt(i) != s.charAt(s.length() - 1 - i)) return false;
    }
    return true;
}`, { timeNote: 'O(n × 2ⁿ), for every input', spaceNote: 'O(n) without the output', lab: '2ⁿ', ns: [2, 4, 6, 8, 10] });

/* ---- 7. Graphs ---- */
W('bfs', 'Try every path', 'n!', 'n', 'DFS over all routes, keeping the shortest. In a dense graph the number of routes explodes.', `
static int hops(Map<Integer, List<Integer>> graph, int from, int to) {
    return walk(graph, from, to, new HashSet<>());
}

static int walk(Map<Integer, List<Integer>> graph, int node, int to, Set<Integer> path) {
    if (node == to) return 0;
    path.add(node);
    int best = -1;
    for (int next : graph.get(node)) {
        if (path.contains(next)) continue;
        int rest = walk(graph, next, to, path);
        if (rest != -1 && (best == -1 || rest + 1 < best)) best = rest + 1;
    }
    path.remove(node);
    return best;
}`, { fit: 1, ns: [2, 3, 4, 5, 6, 7], b: 'Map<Integer, List<Integer>> g = new HashMap<>(); for (int i = 0; i < N; i++) { List<Integer> l = new ArrayList<>(); for (int j = 0; j < N; j++) if (j != i) l.add(j); g.put(i, l); } hops(g, 0, -1);' });
W('islands', 'BFS with a queue', 'n', 'n', 'The same flood, spread with a queue. Safe on huge grids, where recursion could overflow the stack.', `
static int count(int[][] g) {
    int islands = 0;
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    for (int r = 0; r < g.length; r++) {
        for (int c = 0; c < g[0].length; c++) {
            if (g[r][c] == 0) continue;
            islands++;
            g[r][c] = 0;
            Queue<int[]> queue = new ArrayDeque<>();
            queue.offer(new int[]{r, c});
            while (!queue.isEmpty()) {
                int[] cell = queue.poll();
                for (int[] d : dirs) {
                    int x = cell[0] + d[0], y = cell[1] + d[1];
                    if (x < 0 || y < 0 || x >= g.length || y >= g[0].length || g[x][y] == 0) continue;
                    g[x][y] = 0;
                    queue.offer(new int[]{x, y});
                }
            }
        }
    }
    return islands;
}`, { after: 1, lab: '1', timeNote: 'O(rows × cols)', spaceNote: 'O(min(rows, cols)) for the queue' });
W('max-area-island', 'Your own stack', 'n', 'n', 'Depth-first without recursion. Push cells, pop cells, count them.', `
static int maxArea(int[][] g) {
    int best = 0;
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    for (int r = 0; r < g.length; r++) {
        for (int c = 0; c < g[0].length; c++) {
            if (g[r][c] == 0) continue;
            g[r][c] = 0;
            int area = 0;
            Deque<int[]> stack = new ArrayDeque<>();
            stack.push(new int[]{r, c});
            while (!stack.isEmpty()) {
                int[] cell = stack.pop();
                area++;
                for (int[] d : dirs) {
                    int x = cell[0] + d[0], y = cell[1] + d[1];
                    if (x < 0 || y < 0 || x >= g.length || y >= g[0].length || g[x][y] == 0) continue;
                    g[x][y] = 0;
                    stack.push(new int[]{x, y});
                }
            }
            best = Math.max(best, area);
        }
    }
    return best;
}`, { after: 1, lab: 'n', timeNote: 'O(rows × cols)', spaceNote: 'O(rows × cols) at worst' });
W('clone-graph', 'BFS with a queue', 'n', 'n', 'Copy a node when you first see it, and connect the copies while you go.', `
static Node copy(Node node, Map<Node, Node> done) {
    Queue<Node> queue = new ArrayDeque<>();
    done.put(node, new Node(node.val));
    queue.offer(node);
    while (!queue.isEmpty()) {
        Node cur = queue.poll();
        for (Node other : cur.links) {
            if (!done.containsKey(other)) {
                done.put(other, new Node(other.val));
                queue.offer(other);
            }
            done.get(cur).links.add(done.get(other));
        }
    }
    return done.get(node);
}`, { after: 1, timeNote: 'O(V + E)' });
W('rotting-oranges', 'Scan the grid every minute', 'n²', '1', 'Each minute checks all cells, even those that finished long ago.', `
static int minutes(int[][] g) {
    int time = 0;
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int r = 0; r < g.length; r++) {
            for (int c = 0; c < g[0].length; c++) {
                if (g[r][c] == 1 && nearRotten(g, r, c, time + 2)) {
                    g[r][c] = time + 3;
                    changed = true;
                }
            }
        }
        if (changed) time++;
    }
    for (int[] row : g) {
        for (int x : row) {
            if (x == 1) return -1;
        }
    }
    return time;
}

static boolean nearRotten(int[][] g, int r, int c, int limit) {
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    for (int[] d : dirs) {
        int x = r + d[0], y = c + d[1];
        if (x < 0 || y < 0 || x >= g.length || y >= g[0].length) continue;
        if (g[x][y] >= 2 && g[x][y] <= limit) return true;
    }
    return false;
}`, { ns: [4, 8, 12, 16, 24, 32], b: 'int[][] g = new int[N][1]; for (int[] r : g) Arrays.fill(r, 1); g[0][0] = 2; minutes(g);', timeNote: 'O((rows × cols)²) at worst' });
W('pacific-atlantic', 'Search from every cell', 'n²', 'n', 'Each cell runs its own search down to the oceans.', `
static int countBoth(int[][] h) {
    int both = 0;
    for (int r = 0; r < h.length; r++) {
        for (int c = 0; c < h[0].length; c++) {
            boolean[] reached = new boolean[2];
            flow(h, new boolean[h.length][h[0].length], r, c, reached);
            if (reached[0] && reached[1]) both++;
        }
    }
    return both;
}

static void flow(int[][] h, boolean[][] seen, int r, int c, boolean[] reached) {
    seen[r][c] = true;
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    for (int[] d : dirs) {
        int x = r + d[0], y = c + d[1];
        if (x < 0 || y < 0) reached[0] = true;
        else if (x >= h.length || y >= h[0].length) reached[1] = true;
        else if (!seen[x][y] && h[x][y] <= h[r][c]) flow(h, seen, x, y, reached);
    }
}`, { ns: [4, 8, 12, 16, 24, 32], timeNote: 'O((rows × cols)²) at worst' });
W('course-schedule', 'Remove finished courses (Kahn)', 'n', 'n', 'Take courses that wait for nothing. If some can never be taken, there is a cycle. Easier to explain than the three states.', `
static boolean canFinish(int n, int[][] deps) {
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
    int done = 0;
    while (!ready.isEmpty()) {
        int node = ready.poll();
        done++;
        for (int next : graph.get(node)) {
            waiting[next]--;
            if (waiting[next] == 0) ready.offer(next);
        }
    }
    return done == n;
}`, { after: 1, timeNote: 'O(V + E)' });
W('topo-sort', 'Look for a free task every time', 'n²', 'n', 'Each round scans all dependencies again to find a task that is not blocked.', `
static List<Integer> order(int n, int[][] deps) {
    List<Integer> result = new ArrayList<>();
    boolean[] done = new boolean[n];
    while (result.size() < n) {
        int free = -1;
        for (int i = 0; i < n && free == -1; i++) {
            if (done[i]) continue;
            boolean blocked = false;
            for (int[] d : deps) {
                if (d[1] == i && !done[d[0]]) blocked = true;
            }
            if (!blocked) free = i;
        }
        if (free == -1) return new ArrayList<>();
        done[free] = true;
        result.add(free);
    }
    return result;
}`, { timeNote: 'O(V × (V + E)) here, up to O(V² × E) in a bad order' });
W('topo-sort', 'DFS, then reverse', 'n', 'n', 'Finish everything that depends on a task before writing the task down. Reversed, that is a valid order. This version assumes no cycle.', `
static List<Integer> order(int n, int[][] deps) {
    List<List<Integer>> graph = new ArrayList<>();
    for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
    for (int[] d : deps) graph.get(d[0]).add(d[1]);
    boolean[] seen = new boolean[n];
    List<Integer> result = new ArrayList<>();
    for (int i = 0; i < n; i++) visit(graph, i, seen, result);
    Collections.reverse(result);
    return result;
}

static void visit(List<List<Integer>> graph, int node, boolean[] seen, List<Integer> result) {
    if (seen[node]) return;
    seen[node] = true;
    for (int next : graph.get(node)) visit(graph, next, seen, result);
    result.add(node);
}`, { after: 1, timeNote: 'O(V + E)' });
W('components', 'DFS from each new node', 'n', 'n', 'Build the graph, then count how many times a search must start again. The easiest version.', `
static int components(int n, int[][] edges) {
    List<List<Integer>> graph = new ArrayList<>();
    for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
    for (int[] e : edges) {
        graph.get(e[0]).add(e[1]);
        graph.get(e[1]).add(e[0]);
    }
    boolean[] seen = new boolean[n];
    int groups = 0;
    for (int i = 0; i < n; i++) {
        if (seen[i]) continue;
        groups++;
        visit(graph, i, seen);
    }
    return groups;
}

static void visit(List<List<Integer>> graph, int node, boolean[] seen) {
    if (seen[node]) return;
    seen[node] = true;
    for (int next : graph.get(node)) visit(graph, next, seen);
}`, { timeNote: 'O(V + E)' });
W('valid-tree', 'Count edges, then DFS', 'n', 'n', 'n − 1 edges and everything reachable from node 0 means it is a tree.', `
static boolean isTree(int n, int[][] edges) {
    if (edges.length != n - 1) return false;
    List<List<Integer>> graph = new ArrayList<>();
    for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
    for (int[] e : edges) {
        graph.get(e[0]).add(e[1]);
        graph.get(e[1]).add(e[0]);
    }
    return visit(graph, 0, new boolean[n]) == n;
}

static int visit(List<List<Integer>> graph, int node, boolean[] seen) {
    if (seen[node]) return 0;
    seen[node] = true;
    int count = 1;
    for (int next : graph.get(node)) count += visit(graph, next, seen);
    return count;
}`, { timeNote: 'O(n)' });

/* ---- 8. 1-D DP: recursion, then memo or table, then variables ---- */
const EXP = { ns: [4, 6, 8, 10, 12, 14] };
W('climbing-stairs', 'Plain recursion', '2ⁿ', 'n', 'Write the rule directly. The same steps are counted again and again.', `
static int climb(int n) {
    if (n <= 1) return 1;
    return climb(n - 1) + climb(n - 2);
}`, EXP);
W('climbing-stairs', 'Recursion with memo', 'n', 'n', 'Add a notebook: each step is worked out only once.', `
static int climb(int n) {
    return ways(n, new int[n + 1]);
}

static int ways(int n, int[] memo) {
    if (n <= 1) return 1;
    if (memo[n] != 0) return memo[n];
    memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
    return memo[n];
}`);
W('climbing-stairs', 'Table', 'n', 'n', 'Fill the answers from the bottom up. No recursion.', `
static int climb(int n) {
    int[] dp = new int[n + 1];
    dp[0] = 1;
    dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}`);
W('min-cost-stairs', 'Plain recursion', '2ⁿ', 'n', 'The cheapest way to step i, asked from both steps below.', `
static int minCost(int[] cost) {
    return reach(cost, cost.length);
}

static int reach(int[] cost, int i) {
    if (i <= 1) return 0;
    return Math.min(reach(cost, i - 1) + cost[i - 1], reach(cost, i - 2) + cost[i - 2]);
}`, EXP);
W('min-cost-stairs', 'Table', 'n', 'n', 'Store the cheapest cost for every step.', `
static int minCost(int[] cost) {
    int[] dp = new int[cost.length + 1];
    for (int i = 2; i <= cost.length; i++) {
        dp[i] = Math.min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
    }
    return dp[cost.length];
}`);
W('house-robber', 'Plain recursion', '2ⁿ', 'n', 'At each house: skip it, or take it and jump over the next.', `
static int rob(int[] money) {
    return from(money, 0);
}

static int from(int[] money, int i) {
    if (i >= money.length) return 0;
    return Math.max(from(money, i + 1), money[i] + from(money, i + 2));
}`, EXP);
W('house-robber', 'Table', 'n', 'n', 'dp[i] is the best total for the first i houses.', `
static int rob(int[] money) {
    int[] dp = new int[money.length + 1];
    dp[1] = money[0];
    for (int i = 2; i <= money.length; i++) {
        dp[i] = Math.max(dp[i - 1], dp[i - 2] + money[i - 1]);
    }
    return dp[money.length];
}`);
W('house-robber-2', 'Plain recursion, twice', '2ⁿ', 'n', 'The recursive robber on both straight rows.', `
static int from(int[] money, int i, int end) {
    if (i > end) return 0;
    return Math.max(from(money, i + 1, end), money[i] + from(money, i + 2, end));
}

static int rob(int[] money) {
    int n = money.length;
    if (n == 1) return money[0];
    return Math.max(from(money, 0, n - 2), from(money, 1, n - 1));
}`, EXP);
W('house-robber-2', 'Table, twice', 'n', 'n', 'One table for each row. The final version keeps only two numbers.', `
static int line(int[] money, int start, int end) {
    int[] dp = new int[money.length + 2];
    for (int i = end; i >= start; i--) {
        dp[i] = Math.max(dp[i + 1], money[i] + dp[i + 2]);
    }
    return dp[start];
}

static int rob(int[] money) {
    int n = money.length;
    if (n == 1) return money[0];
    return Math.max(line(money, 0, n - 2), line(money, 1, n - 1));
}`);
W('longest-palindrome', 'Check every substring', 'n³', '1', 'n² pieces, each checked from both ends.', `
static String longest(String s) {
    int start = 0, best = 0;
    for (int i = 0; i < s.length(); i++) {
        for (int j = i; j < s.length(); j++) {
            if (j - i + 1 > best && isPalindrome(s, i, j)) {
                start = i;
                best = j - i + 1;
            }
        }
    }
    return s.substring(start, start + best);
}

static boolean isPalindrome(String s, int i, int j) {
    while (i < j) {
        if (s.charAt(i++) != s.charAt(j--)) return false;
    }
    return true;
}`, { fit: 1, timeNote: 'O(n³) at worst' });
W('longest-palindrome', 'Table of palindromes', 'n²', 'n²', 'A piece is a palindrome if its ends match and its inside is one. Remember the inside.', `
static String longest(String s) {
    int n = s.length(), start = 0, best = 0;
    boolean[][] ok = new boolean[n][n];
    for (int j = 0; j < n; j++) {
        for (int i = 0; i <= j; i++) {
            if (s.charAt(i) != s.charAt(j)) continue;
            if (j - i > 2 && !ok[i + 1][j - 1]) continue;
            ok[i][j] = true;
            if (j - i + 1 > best) {
                best = j - i + 1;
                start = i;
            }
        }
    }
    return s.substring(start, start + best);
}`);
W('decode-ways', 'Plain recursion', '2ⁿ', 'n', 'Read one digit or two, and count both branches.', `
static int ways(String s) {
    return from(s, 0);
}

static int from(String s, int i) {
    if (i == s.length()) return 1;
    if (s.charAt(i) == '0') return 0;
    int count = from(s, i + 1);
    if (i + 1 < s.length()) {
        int pair = (s.charAt(i) - '0') * 10 + (s.charAt(i + 1) - '0');
        if (pair <= 26) count += from(s, i + 2);
    }
    return count;
}`, { ...EXP, b: 'ways("1".repeat(N));' });
W('decode-ways', 'Table', 'n', 'n', 'dp[i] counts the ways to read the first i digits.', `
static int ways(String s) {
    int n = s.length();
    int[] dp = new int[n + 1];
    dp[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (s.charAt(i - 1) != '0') dp[i] += dp[i - 1];
        if (i > 1) {
            int pair = (s.charAt(i - 2) - '0') * 10 + (s.charAt(i - 1) - '0');
            if (pair >= 10 && pair <= 26) dp[i] += dp[i - 2];
        }
    }
    return dp[n];
}`);
W('coin-change', 'Plain recursion', '2ⁿ', 'n', 'Try every coin as the last one, and ask again for the rest.', `
static int fewest(int[] coins, int amount) {
    int best = count(coins, amount);
    return best > amount ? -1 : best;
}

static int count(int[] coins, int left) {
    if (left == 0) return 0;
    int best = 1000000;
    for (int coin : coins) {
        if (coin <= left) best = Math.min(best, count(coins, left - coin) + 1);
    }
    return best;
}`, { big: 'cᵃ', timeNote: null, ns: [4, 6, 8, 10, 12, 14] });
W('coin-change', 'Recursion with memo', 'n', 'n', 'The same recursion, but each amount is solved only once.', `
static int fewest(int[] coins, int amount) {
    int best = count(coins, amount, new int[amount + 1]);
    return best > amount ? -1 : best;
}

static int count(int[] coins, int left, int[] memo) {
    if (left == 0) return 0;
    if (memo[left] != 0) return memo[left];
    int best = 1000000;
    for (int coin : coins) {
        if (coin <= left) best = Math.min(best, count(coins, left - coin, memo) + 1);
    }
    memo[left] = best;
    return best;
}`, { timeNote: 'O(amount × coins)' });
W('max-product', 'Try every subarray', 'n²', '1', 'Fix the start, extend the end and keep multiplying.', `
static int maxProduct(int[] nums) {
    int best = nums[0];
    for (int i = 0; i < nums.length; i++) {
        int product = 1;
        for (int j = i; j < nums.length; j++) {
            product = product * nums[j];
            best = Math.max(best, product);
        }
    }
    return best;
}`);
W('word-break', 'Plain recursion', '2ⁿ', 'n', 'Try each first word and solve the rest. The same endings are solved many times.', `
static boolean canBreak(String s, List<String> words) {
    return from(s, words, 0);
}

static boolean from(String s, List<String> words, int start) {
    if (start == s.length()) return true;
    for (int end = start + 1; end <= s.length(); end++) {
        if (words.contains(s.substring(start, end)) && from(s, words, end)) return true;
    }
    return false;
}`, { ns: [2, 4, 6, 8, 10], b: 'canBreak("a".repeat(N) + "b", Arrays.asList("a", "aa", "aaa", "aaaa", "aaaaa", "aaaaaa", "aaaaaaa", "aaaaaaaa", "aaaaaaaaa", "aaaaaaaaaa"));' });
W('word-break', 'Recursion with memo', 'n²', 'n', 'Remember the starting points that failed, so each is tried once.', `
static boolean canBreak(String s, List<String> words) {
    return from(s, new HashSet<>(words), 0, new boolean[s.length() + 1]);
}

static boolean from(String s, Set<String> words, int start, boolean[] failed) {
    if (start == s.length()) return true;
    if (failed[start]) return false;
    for (int end = start + 1; end <= s.length(); end++) {
        if (words.contains(s.substring(start, end)) && from(s, words, end, failed)) return true;
    }
    failed[start] = true;
    return false;
}`, { b: 'canBreak("a".repeat(N) + "b", Arrays.asList("a"));', timeNote: 'O(n²) checks. With the substring copies, up to O(n³)', fit: 1 });
W('lis', 'Take it or leave it', '2ⁿ', 'n', 'For each number, try both choices.', `
static int lis(int[] nums) {
    return from(nums, 0, Integer.MIN_VALUE);
}

static int from(int[] nums, int i, int last) {
    if (i == nums.length) return 0;
    int best = from(nums, i + 1, last);
    if (nums[i] > last) best = Math.max(best, 1 + from(nums, i + 1, nums[i]));
    return best;
}`, { ns: [2, 4, 6, 8, 10, 12] });
W('lis', 'Binary search on tails', 'n log n', 'n', 'tails[k] is the smallest ending of any run of length k + 1. Each number replaces one tail or adds a new one.', `
static int lis(int[] nums) {
    int[] tails = new int[nums.length];
    int size = 0;
    for (int x : nums) {
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        tails[lo] = x;
        if (lo == size) size++;
    }
    return size;
}`, { after: 1, ns: [8, 16, 32, 64, 128, 256] });

/* ---- 9. Intervals and greedy ---- */
W('insert-interval', 'Add, sort and merge', 'n log n', 'n', 'Put the new interval in and run Merge Intervals. Easy, but the list was already sorted.', `
static int[][] insert(int[][] list, int[] add) {
    List<int[]> all = new ArrayList<>();
    for (int[] x : list) all.add(x);
    all.add(add);
    all.sort((a, b) -> a[0] - b[0]);
    List<int[]> result = new ArrayList<>();
    for (int[] cur : all) {
        if (!result.isEmpty() && cur[0] <= result.get(result.size() - 1)[1]) {
            int[] last = result.get(result.size() - 1);
            last[1] = Math.max(last[1], cur[1]);
        } else result.add(cur);
    }
    return result.toArray(new int[result.size()][]);
}`, { fit: 1 });
W('merge-intervals', 'Merge until nothing changes', 'n²', 'n', 'Compare each interval with every kept one. Whenever two touch, join them and check again.', `
static int[][] merge(int[][] list) {
    List<int[]> result = new ArrayList<>();
    for (int[] item : list) {
        int[] cur = item;
        int i = 0;
        while (i < result.size()) {
            int[] other = result.get(i);
            if (cur[0] <= other[1] && other[0] <= cur[1]) {
                cur = new int[]{Math.min(cur[0], other[0]), Math.max(cur[1], other[1])};
                result.remove(i);
                i = 0;
            } else i++;
        }
        result.add(cur);
    }
    return result.toArray(new int[result.size()][]);
}`, { ns: [4, 8, 16, 32, 48, 64] });
W('non-overlapping', 'Take it or leave it', '2ⁿ', 'n', 'After sorting, try both choices for each interval and keep the most.', `
static int removals(int[][] list) {
    Arrays.sort(list, (a, b) -> a[0] - b[0]);
    return list.length - keep(list, 0, Integer.MIN_VALUE);
}

static int keep(int[][] list, int i, int end) {
    if (i == list.length) return 0;
    int best = keep(list, i + 1, end);
    if (list[i][0] >= end) best = Math.max(best, 1 + keep(list, i + 1, list[i][1]));
    return best;
}`, { ns: [2, 4, 6, 8, 10, 12] });
W('non-overlapping', 'Sort by start', 'n log n', '1', 'Also works: on a clash, drop the interval that ends later.', `
static int removals(int[][] list) {
    Arrays.sort(list, (a, b) -> a[0] - b[0]);
    int removed = 0, end = Integer.MIN_VALUE;
    for (int[] cur : list) {
        if (cur[0] >= end) end = cur[1];
        else {
            removed++;
            end = Math.min(end, cur[1]);
        }
    }
    return removed;
}`);
W('meeting-rooms', 'Compare every pair', 'n²', '1', 'Check each meeting against all others.', `
static boolean canAttend(int[][] meetings) {
    for (int i = 0; i < meetings.length; i++) {
        for (int j = i + 1; j < meetings.length; j++) {
            if (meetings[i][0] < meetings[j][1] && meetings[j][0] < meetings[i][1]) return false;
        }
    }
    return true;
}`, { ns: [4, 8, 16, 32, 48, 64] });
W('meeting-rooms-2', 'Count at every start', 'n²', '1', 'The busiest moment is always when some meeting starts. Count who is active at each start.', `
static int rooms(int[][] meetings) {
    int most = 0;
    for (int[] m : meetings) {
        int active = 0;
        for (int[] other : meetings) {
            if (other[0] <= m[0] && m[0] < other[1]) active++;
        }
        most = Math.max(most, active);
    }
    return most;
}`, { ns: [4, 8, 16, 32, 48, 64] });
W('meeting-rooms-2', 'Sort starts and ends separately', 'n log n', 'n', 'Walk through time: a start needs a room, an end frees one. No heap needed.', `
static int rooms(int[][] meetings) {
    int n = meetings.length;
    int[] starts = new int[n], ends = new int[n];
    for (int i = 0; i < n; i++) {
        starts[i] = meetings[i][0];
        ends[i] = meetings[i][1];
    }
    Arrays.sort(starts);
    Arrays.sort(ends);
    int busy = 0, most = 0, e = 0;
    for (int s : starts) {
        busy++;
        while (ends[e] <= s) {
            busy--;
            e++;
        }
        most = Math.max(most, busy);
    }
    return most;
}`, { after: 1 });
W('kadane', 'Try every subarray', 'n²', '1', 'Fix the start and extend the end, keeping a running sum.', `
static int maxSubArray(int[] nums) {
    int best = nums[0];
    for (int i = 0; i < nums.length; i++) {
        int sum = 0;
        for (int j = i; j < nums.length; j++) {
            sum += nums[j];
            best = Math.max(best, sum);
        }
    }
    return best;
}`, { ns: [4, 8, 16, 32, 64, 96] });
W('kadane', 'Divide and conquer', 'n log n', 'log n', 'The best range is in the left half, in the right half, or crosses the middle.', `
static int maxSubArray(int[] nums) {
    return solve(nums, 0, nums.length - 1);
}

static int solve(int[] nums, int lo, int hi) {
    if (lo == hi) return nums[lo];
    int mid = lo + (hi - lo) / 2;
    int left = nums[mid], right = nums[mid + 1], sum = 0;
    for (int i = mid; i >= lo; i--) {
        sum += nums[i];
        left = Math.max(left, sum);
    }
    sum = 0;
    for (int i = mid + 1; i <= hi; i++) {
        sum += nums[i];
        right = Math.max(right, sum);
    }
    return Math.max(left + right, Math.max(solve(nums, lo, mid), solve(nums, mid + 1, hi)));
}`);
W('jump-game', 'Try every jump', '2ⁿ', 'n', 'Recursion over all jump lengths. The same positions are tried many times.', `
static boolean canReach(int[] nums) {
    return from(nums, 0);
}

static boolean from(int[] nums, int i) {
    if (i >= nums.length - 1) return true;
    for (int step = nums[i]; step > 0; step--) {
        if (from(nums, i + step)) return true;
    }
    return false;
}`, { ns: [3, 5, 7, 9, 11, 13], b: 'int[] a = new int[N]; for (int i = 0; i < N - 1; i++) a[i] = N - 2 - i; canReach(a);' });
W('jump-game', 'Table from the back', 'n²', 'n', 'Mark the positions that can reach the end. Each one looks ahead for a marked position.', `
static boolean canReach(int[] nums) {
    int n = nums.length;
    boolean[] good = new boolean[n];
    good[n - 1] = true;
    for (int i = n - 2; i >= 0; i--) {
        for (int step = 1; step <= nums[i] && i + step < n; step++) {
            if (good[i + step]) {
                good[i] = true;
                break;
            }
        }
    }
    return good[0];
}`, { ns: [4, 8, 16, 32, 48, 64], b: 'int[] a = new int[N]; for (int i = 0; i < N - 1; i++) a[i] = N - 2 - i; canReach(a);' });
W('jump-game-2', 'Try every jump', '2ⁿ', 'n', 'Recursion that takes the best of all jump lengths.', `
static int jumps(int[] nums) {
    return from(nums, 0);
}

static int from(int[] nums, int i) {
    if (i >= nums.length - 1) return 0;
    int best = 1000000;
    for (int step = 1; step <= nums[i]; step++) best = Math.min(best, 1 + from(nums, i + step));
    return best;
}`, { ns: [3, 5, 7, 9, 11, 13], b: 'int[] a = new int[N]; for (int i = 0; i < N; i++) a[i] = N - 1 - i; jumps(a);' });
W('jump-game-2', 'Table', 'n²', 'n', 'dp[i] is the fewest jumps to reach i. Each position updates everything it can reach.', `
static int jumps(int[] nums) {
    int n = nums.length;
    int[] dp = new int[n];
    Arrays.fill(dp, n);
    dp[0] = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n && j <= i + nums[i]; j++) {
            dp[j] = Math.min(dp[j], dp[i] + 1);
        }
    }
    return dp[n - 1];
}`, { ns: [4, 8, 16, 32, 48, 64], b: 'int[] a = new int[N]; Arrays.fill(a, N); jumps(a);' });
W('gas-station', 'Try every start', 'n²', '1', 'Drive the full circle from each station until one works.', `
static int start(int[] gas, int[] cost) {
    int n = gas.length;
    for (int s = 0; s < n; s++) {
        int tank = 0, done = 0;
        while (done < n && tank >= 0) {
            int i = (s + done) % n;
            tank += gas[i] - cost[i];
            done++;
        }
        if (tank >= 0) return s;
    }
    return -1;
}`, { ns: [4, 8, 16, 32, 48, 64], b: 'int[] g = new int[N], c = new int[N]; c[N - 1] = 1; start(g, c);' });
W('partition-labels', 'Search the last place each time', 'n²', '1', 'For each letter, scan back from the end to find its last position.', `
static List<Integer> partition(String s) {
    List<Integer> sizes = new ArrayList<>();
    int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        int last = s.length() - 1;
        while (s.charAt(last) != s.charAt(i)) last--;
        end = Math.max(end, last);
        if (i == end) {
            sizes.add(end - start + 1);
            start = i + 1;
        }
    }
    return sizes;
}`, { ns: [4, 8, 16, 32, 64, 96], b: 'partition("a".repeat(N / 2) + "b".repeat(N / 2));' });

/* ---- Extra ---- */
W('n-queens', 'Check the board each time', 'n!', 'n', 'Remember the column of each queen, and compare the new one with all of them.', `
static int queens(int n) {
    return place(new int[n], 0);
}

static int place(int[] cols, int row) {
    if (row == cols.length) return 1;
    int ways = 0;
    for (int c = 0; c < cols.length; c++) {
        cols[row] = c;
        if (safe(cols, row)) ways += place(cols, row + 1);
    }
    return ways;
}

static boolean safe(int[] cols, int row) {
    for (int r = 0; r < row; r++) {
        if (cols[r] == cols[row] || Math.abs(cols[r] - cols[row]) == row - r) return false;
    }
    return true;
}`, { fit: 1, ns: [2, 3, 4, 5, 6, 7], timeNote: 'O(n × n!)' });
W('trie', 'A plain list of words', 'n', 'n', 'Every search compares the prefix with all stored words.', `
static class Trie {
    List<String> words = new ArrayList<>();

    void insert(String word) {
        words.add(word);
    }

    boolean startsWith(String prefix) {
        for (String w : words) {
            if (w.length() >= prefix.length() && w.substring(0, prefix.length()).equals(prefix)) return true;
        }
        return false;
    }
}`, { lab: '1', timeNote: 'O(words × L) per search', b: 'Trie t = new Trie(); for (int i = 0; i < N; i++) t.insert("car"); t.startsWith("do");' });
W('design-twitter', 'Collect all and sort', 'n log n', 'n', 'Gather every tweet from everyone followed, sort by time and take ten.', `
static class Twitter {
    int clock = 0;
    List<int[]> tweets = new ArrayList<>();
    Map<Integer, Set<Integer>> follows = new HashMap<>();

    void post(int user, int tweet) {
        tweets.add(new int[]{clock++, user, tweet});
    }

    void follow(int user, int other) {
        if (!follows.containsKey(user)) follows.put(user, new HashSet<>());
        follows.get(user).add(other);
    }

    List<Integer> feed(int user) {
        List<int[]> mine = new ArrayList<>();
        for (int[] t : tweets) {
            if (t[1] == user || (follows.containsKey(user) && follows.get(user).contains(t[1]))) mine.add(t);
        }
        mine.sort((a, b) -> b[0] - a[0]);
        List<Integer> result = new ArrayList<>();
        for (int i = 0; i < mine.size() && i < 10; i++) result.add(mine.get(i)[2]);
        return result;
    }
}`, { per: 'per feed', fit: 1 });
W('lcs', 'Plain recursion', '2ⁿ', 'n', 'If the letters match, take them. If not, skip one from either word and keep the better.', `
static int lcs(String a, String b) {
    return from(a, b, 0, 0);
}

static int from(String a, String b, int i, int j) {
    if (i == a.length() || j == b.length()) return 0;
    if (a.charAt(i) == b.charAt(j)) return 1 + from(a, b, i + 1, j + 1);
    return Math.max(from(a, b, i + 1, j), from(a, b, i, j + 1));
}`, { ns: [2, 3, 4, 5, 6, 7, 8], fit: 1, big: '2ⁿ⁺ᵐ', b: 'lcs("a".repeat(N), "b".repeat(N));' });
W('lcs', 'Recursion with memo', 'n²', 'n²', 'There are only n × m different questions. Store each answer.', `
static int lcs(String a, String b) {
    int[][] memo = new int[a.length() + 1][b.length() + 1];
    return from(a, b, 0, 0, memo);
}

static int from(String a, String b, int i, int j, int[][] memo) {
    if (i == a.length() || j == b.length()) return 0;
    if (memo[i][j] != 0) return memo[i][j] - 1;
    int best = 0;
    if (a.charAt(i) == b.charAt(j)) best = 1 + from(a, b, i + 1, j + 1, memo);
    else best = Math.max(from(a, b, i + 1, j, memo), from(a, b, i, j + 1, memo));
    memo[i][j] = best + 1;
    return best;
}`, { timeNote: 'O(n × m)', b: 'lcs("a".repeat(N), "b".repeat(N));' });
W('lcs', 'Two rows', 'n²', 'n', 'Each row needs only the row above, so keep two rows in place of the whole table.', `
static int lcs(String a, String b) {
    int[] above = new int[b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        int[] row = new int[b.length() + 1];
        for (int j = 1; j <= b.length(); j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) row[j] = above[j - 1] + 1;
            else row[j] = Math.max(above[j], row[j - 1]);
        }
        above = row;
    }
    return above[b.length()];
}`, { after: 1, timeNote: 'O(n × m)', spaceNote: 'O(m)' });

/* Put the solutions of each problem in order: slow ones, the main one, then the alternatives. */
const MAIN_NAMES = { 'array-access': 'Swap with a temp variable', hashmap: 'Go straight to the bucket', 'fast-power': 'Square and halve', 'prefix-sum': 'Running totals', 'merge-sort': 'Merge sort', 'bubble-sort': 'Bubble sort', 'fib-memo': 'Recursion with memo', 'contains-duplicate': 'Remember in a set', 'valid-anagram': 'Count the letters', 'two-sum': 'Look up the partner in a map', 'group-anagrams': 'Sorted word as the key', 'top-k-frequent': 'Buckets by count', 'encode-decode': 'Write the length first', 'product-except-self': 'Two running products', 'valid-sudoku': 'One bit per digit', 'longest-consecutive': 'Set, start at the beginning of a run', 'valid-palindrome': 'Two pointers', 'two-pointers': 'Two pointers', 'three-sum': 'Sort, fix one, two pointers', 'container-water': 'Two pointers', 'trapping-rain': 'Two pointers', 'best-time-stock': 'Remember the cheapest day', 'sliding-window': 'Window that jumps', 'char-replacement': 'Sliding window', 'permutation-in-string': 'Fixed window of counts', 'min-window': 'Sliding window', 'valid-parentheses': 'Stack', 'min-stack': 'Second stack of minimums', rpn: 'Stack', 'monotonic-stack': 'Stack of waiting days', 'car-fleet': 'Sort once, scan once', 'binary-search': 'Binary search loop', 'search-matrix': 'Binary search as one long row', koko: 'Binary search on the speed', 'find-min-rotated': 'Binary search', 'search-rotated': 'One binary search', 'time-map': 'Binary search', 'reverse-list': 'Three pointers', cycle: 'Slow and fast pointers', 'merge-two-lists': 'Dummy node and tail', 'reorder-list': 'Middle, reverse, merge', 'remove-nth': 'Two pointers, one pass', 'copy-random-list': 'Map from old to new', 'add-two-numbers': 'Loop with a carry', 'find-duplicate': 'Slow and fast pointers', lru: 'Map plus doubly linked list', 'merge-k-lists': 'Heap of list heads', 'invert-tree': 'Recursion', 'tree-depth': 'Recursion', diameter: 'One walk, note the best', 'balanced-tree': 'Height with a failure signal', subtree: 'Compare at every node', 'lca-bst': 'Walk down the tree', 'level-order': 'Queue, one level per round', 'right-side-view': 'Right side first', 'validate-bst': 'Pass a range down', 'kth-smallest-bst': 'Own stack, stop early', 'build-tree': 'Map of positions', 'min-heap': 'Binary heap', 'kth-stream': 'Heap of size k', 'last-stone': 'Max-heap', 'k-closest': 'Heap of size k', 'top-k': 'Heap of size k', 'task-scheduler': 'Formula from the counts', 'median-stream': 'Two heaps', subsets: 'Backtracking', 'combination-sum': 'Loop from the current number', permutations: 'Swap in place', 'word-search': 'Mark the board itself', 'palindrome-partition': 'Check before exploring', bfs: 'BFS', islands: 'Sink with recursion', 'max-area-island': 'Recursion that counts', 'clone-graph': 'Recursion with a map', 'rotting-oranges': 'BFS from all at once', 'pacific-atlantic': 'Climb from the oceans', 'course-schedule': 'DFS with three states', 'topo-sort': 'Queue of ready tasks (Kahn)', components: 'Union-find', 'valid-tree': 'Union-find', 'climbing-stairs': 'Two variables', 'min-cost-stairs': 'Two variables', 'house-robber': 'Two variables', 'house-robber-2': 'Two variables, twice', 'longest-palindrome': 'Grow from each centre', 'decode-ways': 'Two variables', 'coin-change': 'Table', 'max-product': 'Carry the highest and lowest', 'word-break': 'Table', lis: 'Table', 'insert-interval': 'Three parts, one pass', 'merge-intervals': 'Sort by start', 'non-overlapping': 'Sort by end', 'meeting-rooms': 'Sort by start', 'meeting-rooms-2': 'Heap of end times', kadane: 'Kadane', 'jump-game': 'Farthest reach', 'jump-game-2': 'Count the levels', 'gas-station': 'Restart after a failure', 'partition-labels': 'Store the last places', 'n-queens': 'Three marker arrays', trie: 'Tree of letters', 'design-twitter': 'Merge with a heap', lcs: 'Full table' };
/* The main solution is not always the best one to finish on. */
const BEST = { 'fib-memo': 'Two variables', 'merge-sort': 'Merge sort', 'bubble-sort': 'Counting sort', lis: 'Binary search on tails', lcs: 'Two rows', 'copy-random-list': 'Weave the copies in' };
for (const id of ['two-sum-brute', 'fib']) { const i = LESSONS.findIndex(l => l.id === id); if (i >= 0) LESSONS.splice(i, 1); }
for (const r of ROAD) r.ids = r.ids.filter(id => LESSONS.some(l => l.id === id));
for (const l of LESSONS) {
  const cut = l.src.lastIndexOf('\n\npublic static void main'), body = l.src.slice(0, cut), main = l.src.slice(cut), node = (/^static class Node \{[\s\S]*?\n\}\n/.exec(body) || [''])[0];
  const own = { ...l, name: MAIN_NAMES[l.id], note: '' }, all = WAYS[l.id] || [];
  const make = w => ({ ...w, src: (node && !w.noNode && !/static class Node/.test(w.code) ? node + '\n' : '') + w.code + main, bench: w.b || l.bench, ns: w.ns || (w.time === 'n²' ? [4, 8, 16, 32, 48, 64] : w.time === 'n³' ? [4, 8, 12, 16, 24] : w.time === '2ⁿ' ? [2, 4, 6, 8, 10, 12] : w.time === 'n!' ? [2, 3, 4, 5, 6] : l.ns) });
  l.ways = [...all.filter(w => !w.after).map(make), own, ...all.filter(w => w.after).map(make)];
  l.best = Math.max(0, l.ways.findIndex(w => w.name === (BEST[l.id] || own.name)));
}
{ const f = id => LESSONS.find(l => l.id === id); f('fib-memo').title = 'Fibonacci: recursion to DP'; f('fib-memo').real.unshift(['Retry storms', 'Plain recursion has the same shape as a retry storm. If each of 5 service layers retries 3 times, one failure can become 3⁵ = 243 calls at the bottom.']); f('two-sum').real.unshift(['The N+1 query problem', 'The brute force has the same shape as a loop that runs one query per row. It is fine with 50 rows in testing and fails with 50,000 in production.']); f('bubble-sort').title = 'Simple sorts'; f('merge-sort').title = 'Fast sorts'; for (const l of LESSONS) if (l.vs && !f(l.vs)) delete l.vs; delete f('fib-memo').vs; delete f('two-sum').vs; }
if (typeof module !== 'undefined') module.exports = { LESSONS, ROAD };
