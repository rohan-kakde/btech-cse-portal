# Arrays (1D & 2D)

> Subject: `BCB1T03 / BCB1P03 — Problem Solving using 'C'` · Semester: `sem1`

## Key Concepts
- An **array** stores a fixed-size collection of elements of the *same data type* in **contiguous memory locations**.
- **1D arrays** use a single index starting at `0` (`a[0]` to `a[n - 1]`).
- **2D arrays** store rows and columns in **row-major order** in C (`m[rows][cols]`).
- **Linear Search** scans elements one by one — works on unsorted arrays in `O(n)` time.
- **Binary Search** repeatedly halves the search interval — requires a **sorted** array and runs in `O(log n)` time.
- **Bubble Sort** swaps adjacent out-of-order elements across passes (`O(n^2)` worst case).
- **Selection Sort** finds the minimum element in the unsorted suffix and swaps it into place (`O(n^2)` comparisons, at most `n - 1` swaps).

## Formulas / Syntax
- **1D address calculation:** `addr(a[i]) = base + i * sizeof(type)`
- **2D row-major address:** `addr(m[i][j]) = base + (i * cols + j) * sizeof(type)`

```c
int binarySearch(int a[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}
```

- Reference: [C Array & Pointer Overview (cppreference)](https://en.cppreference.com/w/c/language/array)

## Common Pitfalls
- **Out-of-bounds access:** C does not check array bounds; accessing `a[n]` causes *undefined behavior*.
- **Unsorted Binary Search:** Running binary search before sorting returns wrong results silently.
- **Matrix multiplication mismatch:** Multiplying `A(r1 × c1)` and `B(r2 × c2)` requires `c1 == r2`, and the result has dimensions `r1 × c2`.
- **Integer overflow in `mid`:** Prefer `low + (high - low) / 2` over `(low + high) / 2`.

## Quick Practice
1. Trace Bubble Sort pass by pass on `[5, 1, 4, 2, 8]`.
2. Write a C snippet to print the **transpose** of a `3 × 3` matrix.
3. Why does Binary Search fail on an unsorted array, and how many comparisons does it take in the worst case for `n = 16`?

