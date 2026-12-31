# Memory Organization

> Subject: `BCB2T08 — Computer Architecture & Organization` · Semester: `sem2`

## Key Concepts
- **Memory Hierarchy:** Organized from fastest/smallest to slowest/largest — *Registers → L1/L2/L3 Cache → Main Memory (RAM) → Secondary Storage*.
- **Temporal Locality:** Recently accessed data is likely to be accessed again soon (e.g., loop counters).
- **Spatial Locality:** Addresses near a recently accessed location are likely to be accessed soon (e.g., arrays).
- **Memory Interleaving:** Splits memory into independent banks so consecutive words can be fetched in parallel, boosting bandwidth.
- **Direct Mapped Cache:** Each memory block maps to exactly one cache line (`index = block mod num_lines`).
- **Fully Associative Cache:** A block can go into any cache line (flexible, higher tag-comparison cost).
- **Set-Associative Cache (`k`-way):** A memory block maps to one set; any of the `k` lines in that set can hold it.
- **Replacement Algorithms:** `LRU` (Least Recently Used), `FIFO` (First-In First-Out), `LFU`, and `Random`.
- **Write Policies:** **Write-Through** updates cache and main memory together; **Write-Back** updates main memory only when a dirty block is evicted.

## Formulas / Syntax
- **Average Memory Access Time (AMAT):**
  `AMAT = Hit Time + (Miss Rate × Miss Penalty)`
- **Hit Rate & Miss Rate:** `Hit Rate + Miss Rate = 1`
- **Address split (Direct / Set-Associative):** `[ Tag | Line/Set Index | Block Offset ]`

```text
Offset bits = log2(Block Size in bytes)
Index bits  = log2(Number of Sets or Cache Lines)
Tag bits    = Total Address Bits - (Index bits + Offset bits)
```

> Exam tip: For a direct-mapped cache, number of sets equals number of cache lines (`k = 1`).

- Reference: [CPU Cache Overview (Wikipedia)](https://en.wikipedia.org/wiki/CPU_cache)

## Common Pitfalls
- **Mixing up word vs byte addressing:** Always check whether block size and memory size are given in bytes or words before taking `log2`.
- **Forgetting write-back dirty bit:** Write-Back reduces memory traffic but requires a *dirty bit* per cache line.
- **Ignoring block size trade-offs:** Larger blocks improve spatial locality up to a point, but too large a block increases miss penalty and reduces the number of lines.

## Quick Practice
1. A system has a `32`-bit byte address, `64 B` block size, and `256` lines in a direct-mapped cache. Compute the **Offset**, **Index**, and **Tag** bit counts.
2. If cache hit time is `2 ns`, miss rate is `5%`, and miss penalty is `40 ns`, find **AMAT**.
3. Compare **Write-Through** and **Write-Back** policies in two bullet points each.
