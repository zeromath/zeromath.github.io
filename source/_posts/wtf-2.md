---
title: "Why Transparent Functional (2): Type Systems and the Curry–Howard Isomorphism"
date: 2026-04-07 22:02:37
updated: 2026-04-07 22:02:37
categories: Computer Science
tags:
  - Haskell
  - Functional Programming
  - Type Theory
  - Logic
  - Category Theory
mathjax: true
---

Welcome to Episode 2 of the **WTF (*Why Transparent Functional*)** series! Today let's talk about Haskell—specifically its type system.

Last time we explored $\lambda$-calculus and its equivalence with Turing machines, seeing how core Haskell idioms like currying and function composition come straight out of $\lambda$-calculus. Today I want to share something even more mind-bending: the **Curry–Howard Isomorphism**.

<!-- more -->

### The Curry–Howard Isomorphism

You can state the entire isomorphism in a single sentence: **programming logic and mathematical proof are fundamentally the exact same thing—a *Program* is a *Proof*, and its *Type* is the *Proposition* it proves.**

That sounds abstract, so let's make it concrete in Haskell. Propositions in logic correspond to types in Haskell:
- Logical **AND** ($\land$) corresponds to a **product / pair type** (you must supply *both* a proof of `a` and a proof of `b`):
  ```haskell
  data And a b = And a b -- or simply (a, b)
  ```
- Logical **OR** ($\lor$) corresponds to a **sum / tagged union type** (you supply *either* a proof of `a` or a proof of `b`):
  ```haskell
  data Or a b = Left a | Right b -- Haskell's Either a b
  ```
- Logical **implication** ($A \to B$) corresponds to the **function type** `a -> b`: proving "$A$ implies $B$" is literally constructing a total function that turns any proof of $A$ into a proof of $B$!

For instance, elementary logic tells us $P \land Q \to P$ is a tautology (if $P$ and $Q$ both hold, $P$ certainly holds). In Haskell, its proof is the projection onto the first coordinate:

```haskell
projection :: (a, b) -> a
projection (x, y) = x
```

Conversely, $P \lor Q \to P$ is *not* valid in general (knowing "$P$ or $Q$" isn't enough to guarantee $P$), which corresponds to the impossibility of implementing a total function:

```haskell
wtf :: Either a b -> a
wtf (Left x)  = x
wtf (Right y) = ??? -- Stuck! We only have a value of type b, no way to manufacture an a!
```

### A Fun Example: Proving $a + b = b + a$ at Compile Time

Writing a program = writing a proof—and the typechecker *is* your proof assistant!

There is a delightful kata on Codewars called [A+B=B+A? Prove it!](https://www.codewars.com/kata/59db393bc1596bd2b700007f): use Haskell's type system to prove commutativity of addition from the Peano axioms, checked completely at compile time.

First, let's lift Peano natural numbers to the type level using GADTs (Generalized Algebraic Data Types), which let value constructors refine type indices—instead of lumping `0, 1, 2` into a single `Int` type, `0`, `1`, `2` each inhabit their own singleton type `Natural Z`, `Natural (S Z)`, `Natural (S (S Z))`:

```haskell
data Z
data S n

data Natural :: * -> * where
    NumZ :: Natural Z
    NumS :: Natural n -> Natural (S n)
```

Our Peano / Church numbers now carry exact type-level structure:

```haskell
NumZ               :: Natural Z         -- 0
NumS NumZ          :: Natural (S Z)     -- 1
NumS (NumS NumZ)   :: Natural (S (S Z)) -- 2
```

Think of `Z` as `x` and `S` as `f` from Episode 1's Church numerals—except lifted into Haskell's type system!

Now suppose we want to prove $m + n = n + m$ for arbitrary $m, n$:
- `m` has type `Natural (S (S (... Z)))` with $m$ nested `S`'s.
- `n` has type `Natural (S (S (... Z)))` with $n$ nested `S`'s.

Two immediate questions:
1. How do we define addition on *types*?
2. How do we express *equality* between two type-level expressions?

Using **Type Families** (type-level functions), we write the two Peano axioms for addition directly on types:

```haskell
-- Declare a type-level addition operator :+:
type family (:+:) (n :: *) (m :: *) :: *
-- Peano Axiom 1: 0 + m = m
type instance Z :+: m = m
-- Peano Axiom 2: (1 + n) + m = 1 + (n + m)
type instance S n :+: m = S (n :+: m)
```

Next, we inductively define a propositional equality witness `Equal a b` between two natural-number types:

```haskell
data Equal :: * -> * -> * where
    EqlZ :: Equal Z Z
    EqlS :: Equal n m -> Equal (S n) (S m)
```

And now we write the **program (= proof!)** by induction:

```haskell
-- | Reflexivity: for any n, n = n.
reflexive :: Natural n -> Equal n n
reflexive NumZ = EqlZ
reflexive (NumS n) = EqlS . reflexive $ n

-- | Symmetry: if a = b, then b = a.
symmetric :: Equal a b -> Equal b a
symmetric EqlZ = EqlZ
symmetric (EqlS x) = EqlS . symmetric $ x

-- | Transitivity: if a = b and b = c, then a = c.
transitive :: Equal a b -> Equal b c -> Equal a c
transitive EqlZ EqlZ = EqlZ
transitive (EqlS x) (EqlS y) = EqlS $ transitive x y

-- | Key inductive lemma: a + (1 + b) = 1 + (a + b)
plusLemma :: Natural a -> Natural b -> Equal (a :+: S b) (S (a :+: b))
plusLemma NumZ b = EqlS . reflexive $ b
plusLemma (NumS a) b = EqlS $ plusLemma a b

-- | Theorem: a + b = b + a
plusCommutes :: Natural a -> Natural b -> Equal (a :+: b) (b :+: a)
plusCommutes NumZ NumZ = EqlZ
plusCommutes NumZ (NumS b) = EqlS $ plusCommutes NumZ b
plusCommutes a NumZ = symmetric $ plusCommutes NumZ a
plusCommutes a (NumS b) = transitive (plusLemma a b) (EqlS $ plusCommutes a b)
```

It may not be the prettiest Haskell code you'll ever read, **but the moment GHC compiles it (with totality), Curry–Howard guarantees we have proved $a + b = b + a$!**

## The Holy Trinity (Curry–Howard–Lambek)

Even better, Curry–Howard expands from a duet into a **trinity** once you bring **Category Theory** into the room (the *Curry–Howard–Lambek correspondence*):

1. **Logic:** Propositions and Proofs.
2. **Computation:** Types and Programs ($\lambda$-calculus).
3. **Category Theory:** Objects and Morphisms (in a Cartesian Closed Category).

Here is the Rosetta Stone connecting all three:

| **Logic** | **Computation / Type Theory** | **Category Theory** |
| :--- | :--- | :--- |
| **Proposition** | **Type** | **Object** |
| **Proof** | **Program / Term** | **Morphism** |
| Implication ($A \Rightarrow B$) | Function type (`A -> B`) | Exponential object ($B^A$) |
| Conjunction ($A \wedge B$) | Product type (`(A, B)`) | Categorical product ($A \times B$) |
| Disjunction ($A \vee B$) | Sum type (`Either A B`) | Categorical coproduct ($A + B$) |
| Truth ($\top$) | Unit type (`()`) | Terminal object ($1$) |
| Falsity ($\bot$) | Empty / Bottom type (`Void`) | Initial object ($0$) |

Suddenly it becomes crystal clear *why* Haskell insists so fiercely on **pure functions** without hidden mutation or side effects: we want programs to *be* mathematical morphisms! Morphisms in a category compose associatively with genuine identities; if calling a function secretly mutates global state or launches missiles on the side, equational reasoning collapses immediately.

## Another Fun Example: Calculating an Algorithm Algebraically

Enforcing pure functions unlocks an extraordinary superpower: **we can *calculate* with programs the exact same way we simplify algebraic equations in high school!**

For example, mapping `g` over a list and then mapping `f` over the result (`map f . map g`) is *provably equal* to traversing the list once with their composition (`map (f . g)`). That law only holds unconditionally because `f` and `g` are pure!

Let's watch equational reasoning derive **Kadane's $O(n)$ Maximum Subarray Sum algorithm** straight out of a naive $O(n^3)$ specification! Given a list `[Int]`, we want the maximum sum over all contiguous subarrays (`segs`).

Start from the dead-obvious specification:

```haskell
maxSubsequenceSum = maximum . map sum . segs
```

where `segs` enumerates all contiguous subarrays by taking all suffixes (`tails`) of all prefixes (`inits`) and flattening:

```haskell
segs = concat . map tails . inits
```

Quick sanity check:
- `inits [1, 2, 3] = [[], [1], [1, 2], [1, 2, 3]]`
- `tails [1, 2]    = [[1, 2], [2], []]`
- `concat :: [[a]] -> [a]`

Substitute `segs` into our spec:

```haskell
maxSubsequenceSum = maximum . map sum . concat . map tails . inits
```

Since `concat` just flattens one layer of brackets, pushing `map sum` past `concat` lifts it by one `map` (`map f . concat = concat . map (map f)`):

```haskell
maxSubsequenceSum = maximum . concat . map (map sum) . map tails . inits
```

Next, taking the maximum of a flattened list of lists is the same as taking the maximum of each inner list first, then taking the outer maximum (`maximum . concat = maximum . map maximum`):

```haskell
maxSubsequenceSum = maximum . map maximum . map (map sum) . map tails . inits
-- Now fuse the three adjacent maps via `map f . map g = map (f . g)`:
maxSubsequenceSum = maximum . map (maximum . map sum . tails) . inits
```

Zoom in on the expression inside `map (...)`:

```haskell
maximum . map sum . tails
```

Applied to any prefix `[x_1, ..., x_k]`, it computes the maximum suffix sum ending at `x_k` (including the empty suffix of sum `0`). A moment's thought (or Horner's rule / fold-fusion!) shows this is a single left fold:

```haskell
foldl f 0
  where f acc x = max 0 (acc + x) -- equivalently: if acc + x < 0 then 0 else acc + x
```

*(Note: whether non-empty or empty subarrays are allowed only shifts the base case; with empty subarray allowed = `0`, `f acc x = max 0 (acc + x)`—or `if acc < 0 then x else acc + x` for non-empty prefixes!)*

Substitute `foldl f 0` back in:

```haskell
maxSubsequenceSum = maximum . map (foldl f 0) . inits
```

Now apply the classic **Scan Lemma**: folding over every prefix of a list (`map (foldl f e) . inits`) is *literally* `scanl f e` in $O(n)$!

```haskell
maxSubsequenceSum = maximum . scanl f 0 -- Kadane's O(n) algorithm!
```

> [!note]
> This style of program derivation is called **BMF (Bird–Meertens Formalism)**, or * Squiggol*. Its core philosophy is to start with a transparently correct specification and derive an optimal algorithm by pure equational laws (map fusion, fold promotion, the scan lemma)—turning an $O(n^3) \to O(n)$ optimization into clean symbolic algebra!

## Closing Thoughts

The first time I heard "writing a program is writing a mathematical proof," my brain nearly short-circuited—until I watched GHC typecheck a full inductive proof of `a + b = b + a`.

The first time I saw an algorithm *calculated* like an algebra homework problem, my brain short-circuited all over again. Once you commit to pure functions, abstraction pays compound interest: aside from recognizing the small step function `f`, every single step from $O(n^3)$ brute force to Kadane's $O(n)$ algorithm was mechanical symbolic rewriting.

Functional programming really is magical!
