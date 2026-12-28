---
title: "Why Transparent Functional (3): Category Theory and Monads"
date: 2026-04-20 21:45:46
updated: 2026-04-20 21:45:46
categories: Computer Science
tags:
  - Haskell
  - Functional Programming
  - Category Theory
  - Monad
mathjax: true
---

To anyone comfortable with mathematics, Haskell's type system looks immediately like a category **`Hask`**:

- **Objects:** Haskell types (`Int`, `String`, `Bool`, ...).
- **Morphisms:** Pure functions between types (`f :: Int -> Bool`).
- **Composition:** Function composition $f \circ g$ (`f . g`), which is associative with identity `id`.

In pure mathematics, functions are total, static mappings. In real-world programming, however, computations run into messy realities—most notably, **a computation can fail** (a file doesn't exist, permissions are denied, someone divides by `0`...).

<!-- more -->

# Monads Abstract Computational Structure

## Starting from Error Handling

Suppose we have a three-step pipeline where every step might fail. Anyone who has written Go knows the `if err != nil` incantation by heart:

```go
a, err := Step1()
if err != nil { return nil, err }

b, err := Step2(a)
if err != nil { return nil, err }

c, err := Step3(b)
if err != nil { return nil, err }
```

It's explicit, sure—but it completely shatters **composability**! From a category theorist's point of view, we *wanted* to compose arrows
$$f: A \to B, \quad g: B \to C$$
whereas in reality we are stuck with arrows
$$f: A \to B \cup \{\text{Error}\}, \quad g: B \to C \cup \{\text{Error}\}$$
Because the domain of $g$ is $B$ rather than $B \cup \{\text{Error}\}$, ordinary composition $g \circ f$ doesn't even typecheck!

### `Maybe`: Making Failure Algebraic

In Haskell, we encode "a value or failure" algebraically with the `Maybe` type:

```haskell
data Maybe a = Just a | Nothing
```

Now our effectful functions have signatures:
- `f :: a -> Maybe b`
- `g :: b -> Maybe c`

How do we compose these two "embellished" arrows into a single arrow `a -> Maybe c`?
1. First, since `Maybe` is a functor (`fmap`), lift $g$ to act inside `Maybe`:
   $$\mathrm{Maybe}(g) : \mathrm{Maybe}(b) \to \mathrm{Maybe}(\mathrm{Maybe}(c))$$
2. Now ordinary composition works! We get:
   $$\mathrm{Maybe}(g) \circ f : a \to \mathrm{Maybe}(\mathrm{Maybe}(c))$$

We're *almost* there—except we landed in `Maybe (Maybe c)` instead of `Maybe c`!

Mathematically, viewing `Maybe` as an endofunctor $M: \text{Hask} \to \text{Hask}$, all we need to finish the job (alongside a unit $\eta: \mathrm{id} \Rightarrow M$, i.e. `Just`) is a natural transformation that flattens nested layers:
$$\mu: M \circ M \Rightarrow M$$
(satisfying associativity and unit laws). **That—an endofunctor $(M, \eta, \mu)$—is a Monad!** (And arrows of the shape `a -> M b` are the morphisms of its *Kleisli category*, where composition is suddenly restored!)

## Monads Factor Out Boilerplate Plumbing

Across programming, countless recurring patterns share the exact same shape `a -> m b`—pure input `a`, output `b` wrapped in some extra computational context `m`—where we desperately want clean composition `(a -> m b) -> (b -> m c) -> (a -> m c)`.

Many Haskell tutorials call a Functor or Monad a "box" or "container." As a mathematician I'm slightly allergic to the "box" metaphor (good luck picturing a continuation or reader function as a box!), yet as a programming intuition it captures something real: `m b` pairs a result of type `b` with **standardized auxiliary structure**, and since propagating that auxiliary structure (like short-circuiting on `Nothing` in Go's `if err != nil`) follows one canonical rule every single time, humans shouldn't hand-write the plumbing—let mathematics and the compiler wire it once and for all!

Better yet, look how many radically different programming features turn out to be familiar mathematical Monads in disguise.

# Classic Mathematical Monads in Code

## 1. The $\operatorname{Hom}(R, -)$ Functor: Environment Dependency (`Reader`)

Fix an object $R$ and consider the covariant Hom-functor $M(A) = \operatorname{Hom}(R, A)$ (in Haskell, the function type `R -> a`). Its Monad multiplication $\mu$ is effortless to write down:
$$
\begin{align*}
\mu_A : \operatorname{Hom}(R, \operatorname{Hom}(R, A)) &\longrightarrow \operatorname{Hom}(R, A) \\
f &\longmapsto \big(r \mapsto f(r)(r)\big)
\end{align*}
$$
Categorically, this comes straight from the currying adjunction
$$\operatorname{Hom}(R,\operatorname{Hom}(R,A)) \cong \operatorname{Hom}(R\times R,A)$$
precomposed with the diagonal map $\Delta: R \to R \times R$ ($r \mapsto (r, r)$)!

Now stare at that formula for thirty seconds—what programming scenario is it describing?

Interpret $R$ as a read-only **Environment** (configuration, database connection handle, request context...). A Kleisli arrow `a -> (R -> b)` is a function from `a` to `b` that also needs to peek at the environment `R`. And $\mu$ (via the diagonal $\Delta$) simply **broadcasts the exact same environment $r \in R$ implicitly to both steps of a composition** without you having to thread `cfg` manually through 20 function arguments!

In Haskell, this is the **`Reader` Monad**.

## 2. The $(-) \times W$ Functor: Structured Logging (`Writer`)

Let $(W, \cdot, e)$ be any **Monoid**. Then $M(A) = A \times W$ is a Monad whose unit attaches the identity $(a \mapsto (a, e))$ and whose multiplication $\mu_A: (A \times W) \times W \to A \times W$ multiplies the two monoid tags:
$$((a, w_1), w_2) \longmapsto (a, w_1 \cdot w_2)$$

What is this in code? Every step produces a value `a` alongside an auxiliary log entry $w \in W$, and composing two steps automatically concatenates their logs via the monoid operation (e.g. `String` / `[LogEntry]` concatenation, or summing elapsed costs!).

In Haskell, this is the **`Writer` Monad**.

## 3. Adjoint Functor Composition: Mutable State (`State` & `IO`)

Now combine the two functors above for a fixed state object $S$: consider $M(A) = \operatorname{Hom}(S, A \times S)$. Writing its multiplication
$$
\begin{align*}
\operatorname{Hom}(S,\operatorname{Hom}(S,A\times S)\times S) &\longrightarrow \operatorname{Hom}(S,A\times S)\\
f &\longmapsto \text{???}
\end{align*}
$$
by hand looks slightly fiddly at first glance—so instead of brute-forcing it, remember a standard theorem of category theory: **every adjunction $F \dashv G$ induces a Monad $M = G \circ F$!**

Take $F = (-) \times S$ and $G = \operatorname{Hom}(S, -)$, which form the classic product–exponential adjunction $F \dashv G$. Its counit is the evaluation natural transformation $\mathrm{ev}: F G \Rightarrow \mathrm{id}$, which on any object $X$ evaluates a pair $(g, s) \in \operatorname{Hom}(S, X) \times S$ to $g(s) \in X$. Immediately, the Monad multiplication $\mu: M^2 \Rightarrow M$ is just whiskering the counit in the middle:
$$G F G F = G(F G)F \xrightarrow{\;G(\mathrm{ev})_F\;} G F$$
Unpacking that one symbol on elements gives the exact formula with zero guesswork:
$$
\begin{align*}
\mu_A: \operatorname{Hom}(S, \operatorname{Hom}(S, A \times S) \times S) &\longrightarrow \operatorname{Hom}(S, A \times S) \\
f &\longmapsto \big(s \mapsto g(s') \;\text{ where }\; (g, s') = f(s)\big)
\end{align*}
$$
Look at what it does operationally: given an initial state $s \in S$, running the outer step $f(s)$ yields both a next computation $g$ and an **updated state $s'$**; $\mu$ feeds the new state $s'$ straight into $g(s')$ to produce the final `(result, finalState)` in $A \times S$!

Pure functions, zero mutable variables—yet threading $S$ through $G \circ F$ models stateful computation completely! In Haskell, this is the **`State` Monad**. And when you take the bold conceptual leap of setting `S = RealWorld` (an opaque token representing the outside universe that cannot be duplicated), that conceptual model becomes Haskell's famous **`IO` Monad**!

### Summary

Monads weren't invented as dark magic to "force sequential execution." They exist to **restore function composition**: whenever pure functions are enriched with side-context (failure, read-only environments, accumulated logs, evolving state), naive composition `g . f` breaks. A Monad supplies the canonical flattening map $\mu: M^2 \Rightarrow M$ (`join`) so enriched computations compose just as cleanly and associatively as ordinary mathematical functions.

That's also what my series title, **"Why Transparent Functional,"** is getting at: real-world software inevitably confronts "impure" friction—errors, configuration, state, I/O—and Monads give us a transparent algebraic lens that factors the plumbing cleanly away from the core logic, preserving equational clarity without hiding what effects can happen.
