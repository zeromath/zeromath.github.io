---
title: "Why Transparent Functional (1): Lambda Calculus"
date: 2026-03-29 22:56:16
updated: 2026-04-05 00:04:41
categories: Computer Science
tags:
  - Haskell
  - Functional Programming
  - Lambda Calculus
  - Logic
mathjax: true
---

I wonder what first comes to mind when people hear about the programming language Haskell. For me, what initially drew me in was the rumor that "it's connected to category theory." Later, even after reading plenty of books and writing some Haskell code myself, I still couldn't pin down *where* the concrete relationship between the language and mathematics actually lived. I could vaguely see mathematical shadows everywhere, yet I kept wondering: is category theory just here to supply fancy names, or does it genuinely do real work? Most explanations I found online felt slightly unsatisfying too—perhaps because my perspective is backwards from most programmers': for me, the pure mathematical definitions are trivial, whereas *how that mathematics shapes Haskell itself* is what I really wanted to understand.

Along the way I kept bumping into buzzwords—**Monads**, the **Y Combinator**, **$\lambda$-calculus**... What are they actually doing, and how do they fit together? For a long time it felt like a tangled mess. Now, in the age of AI, I finally have a tireless sparring partner to bounce questions off of, and the pieces clicked into place. So I wanted to jot down these reflections—not as a textbook or formal tutorial, more like a personal notebook or thinking diary, trying to put each concept at its proper conceptual layer and make the underlying intuition transparent.

Welcome to Episode 1 of the **WTF (*Why Transparent Functional*)** series. Let's start from $\lambda$-calculus.

Code is cheap, let's think.

<!-- more -->

### The Fear of Being Dominated by Loops

In most imperative languages (like C++ or Java), we are used to commanding the computer through control structures: **sequencing, branching, loops, jumps**. They are the bedrock of programming—and also the single biggest breeding ground for bugs, especially loops (who hasn't been haunted by off-by-one `i+1` or `i-1` index errors?).

Suppose you want to add `10` to every element of an array. In C++ you write:

```c++
std::vector<int> numbers = {10, 20, 30};
for (int i = 0; i < numbers.size(); ++i) {
  numbers[i] += 10;
}
```

For such a simple intent, you have to micromanage the machine step by step: initialize an index `i`, increment by `1` each iteration, specify the stopping condition `i < size`... It feels like wrapping a one-line thought inside ten layers of boilerplate.

In Haskell, the same logic is a single line:

```haskell
map (+10) [10, 20, 30]
```

Even someone who has never touched Haskell can read it at a glance: **"Map the function `(+10)` across every element of the list."** That is the mental shift from **"How to do it"** to **"What to do."**

### FP = What, IP = How

That shift from *How* to *What* is the paradigm shift from Imperative Programming (IP) to Functional Programming (FP)—and the root difference goes all the way back to the mathematical models underneath them.

The mathematics behind imperative programming is the **Turing machine**, whose tape-and-state model is concrete enough that it needs no introduction here (when in doubt, ask your favorite AI to ELI5 it).

The mathematics behind functional programming is **$\lambda$-calculus**. Despite the intimidating name and Greek letter, the idea is disarmingly simple 😂—in plain words: *"Functions are everything, and everything is a function."*

> [!note] Haskell's Logo
> No coincidence: Haskell's official logo is built right out of a $\lambda$.

In this universe, there are no mutable variables—only functions and function application.

Its syntax has just **three rules**:
1. **Variables:** $x$ *(Wait—didn't you just say there are no variables?!)*
2. **Abstraction:** $\lambda x.M$ defines an anonymous function taking input $x$ and returning the expression $M$. For example, $\lambda x.x$ is the identity function $\mathrm{id}$.
3. **Application:** $(\lambda x.M)N$ applies the function $\lambda x.M$ to the argument $N$. For example, $(\lambda x.x)y$ applies the identity function to $y$ (yielding $y$).

A quick word on "variables": here a variable is really just a *formal parameter*—we write $x$ only so we have a handle to refer to the input inside the body of a function. In fact, you can eliminate variables *completely*—see **Appendix 2: Combinatory Logic**!

> [!note] A Bit of History
> Why did Alonzo Church pick the Greek letter $\lambda$? In the early 20th century, Whitehead and Russell's *Principia Mathematica* denoted function abstraction by placing a circumflex ("hat") over the bound variable, like $\hat{x}$ for a function of $x$. Church initially wanted to write $\hat{x}.B$ to distinguish a bound function parameter from a free variable, but typesetters found placing a hat directly over letters awkward and error-prone. To make printing easier, Church moved the caret in front of the variable: $\wedge x.B$. In handwriting and subsequent typesetting, $\wedge$ naturally morphed into the uppercase/lowercase Greek lambda, **$\lambda$**!

Its evaluation rules are even simpler—just **two rules**:

1. **Renaming bound parameters changes nothing ($\alpha$-conversion):** Inside a function, the specific symbol chosen for a parameter doesn't matter as long as you rename it consistently. Thus $\lambda x.x$, $\lambda \text{中}.\text{中}$, $\lambda \text{똠}.\text{똠}$, and $\lambda \text{む}.\text{む}$ are all the exact same identity function.
2. **Function application is textual substitution ($\beta$-reduction):** Applying $\lambda x.M$ to $N$ simply replaces every (free) occurrence of $x$ inside $M$ with $N$ (avoiding variable capture).

> [!note]
> Alert readers will notice: wait—every $\lambda$-abstraction only takes **one** parameter! What about multi-argument functions? If you know Haskell, you already know the trick: if you feed one argument (say `1`) into a two-argument function (say addition `+`), what remains is a one-argument function (`(+1)`). So an $n$-ary function in $\lambda$-calculus is simply a unary function returning an $(n-1)$-ary function:
> $$f(x_1,\cdots,x_n)=\lambda x_1.\lambda x_2.\cdots\lambda x_n.f(x_1,\cdots,x_n).$$
> By no coincidence whatsoever, Haskell treats *every* function this way: partial application produces a new function automatically. This is called **currying**, named after Haskell Curry.

> [!note]
> Even sharper readers will notice something else: none of these functions have *names*!
> Jot that down in your notebook—it'll be on the exam in a minute.

The miracle is that with *nothing* besides anonymous functions and those two rules, you can compute everything a Turing machine can compute! That equivalence rests on a simple recipe: **Turing Machine = Natural Numbers + Recursion**. Every tape configuration and transition of a Turing machine can be encoded as natural numbers; once we can represent natural numbers and arithmetic, we can simulate single steps, and *recursion* unlocks unboundedly many steps.

### Encoding Natural Numbers: Church Numerals

Church noticed that we can define natural numbers *purely out of functions*. Given any function $f$ and any starting value $x$, the natural number $n$ is defined as the higher-order function that **applies $f$ to $x$ successively $n$ times**:

| **Number** | **Meaning (Semantics)** | **Lambda Term** |
| :--- | :--- | :--- |
| **0** | Apply $f$ to $x$ **zero** times | $\lambda f. \lambda x. x$ |
| **1** | Apply $f$ to $x$ **one** time | $\lambda f. \lambda x. f x$ |
| **2** | Apply $f$ to $x$ **two** times | $\lambda f. \lambda x. f (f x)$ |
| **3** | Apply $f$ to $x$ **three** times | $\lambda f. \lambda x. f (f (f x))$ |
| ... | ... | ... |
| **n** | Apply $f$ to $x$ **$n$** times | $\lambda f. \lambda x. f^n x$ |

The first time I saw this table, my reaction was: *WTF?* What is $f$? What is $x$? How is "applying $f$ several times" a *number*?!

The key insight is that a natural number is no longer a static *noun*—it is a *process* ($n$ literally *is* the action "do something $n$ times"). Let's test it on concrete inputs:

Suppose we plug in:
- $a = \text{Alice}$
- $g = \lambda y.(\text{father of } y)$

Then:
$$
\begin{align*}
0ga&=(\lambda f.\lambda x.x)ga \\
&=(\lambda x.x)a \qquad \beta\text{-reduction for }f \\
&= a =\text{Alice} \qquad \beta\text{-reduction for }x\\
1ga&=(\lambda f.\lambda x.fx)ga \\
&=(\lambda x.gx)a \qquad \beta\text{-reduction for }f\\
&=(\lambda x.\text{father of } x)a \qquad \beta\text{-reduction for }y \text{ in }g\\
&=\text{Alice's father} \qquad \beta\text{-reduction for }x\\
2ga&=(\lambda f.\lambda x.f(fx))ga=(\lambda x.\text{father of father of } x)a=\text{Alice's grandfather}
\end{align*}
$$
Voilà—a canonical correspondence between natural numbers and Alice's paternal lineage!

Or suppose we actually have a symbol `0` and a successor operation `succ` (`succ n = n + 1`), and plug in $a = 0$ and $g = \mathrm{succ}$:
$$
\begin{align*}
0ga&=(\lambda f.\lambda x.x)ga=a=0 \\
1ga&=(\lambda f.\lambda x.fx)ga= \mathrm{succ}(0) \\
2ga&=(\lambda f.\lambda x.f(fx))ga= \mathrm{succ}(\mathrm{succ}(0))
\end{align*}
$$
Out pop the familiar natural numbers!

> [!note]
> As every elementary-schooler knows, this is literally the functional incarnation of the **Peano Axioms**!

In short, Church distilled the structural essence of the natural numbers—"start somewhere, and step forward one by one"—and encoded that pure iterative structure directly as functions. You don't need primitive "number objects": once you can express a starting point and an ordered step, arithmetic emerges on its own.

> [!note] Interesting Facts
> How do addition and multiplication look on Church numerals?
> $$
> \begin{align*}
> \mathrm{PLUS} &= \lambda m. \lambda n. \lambda f. \lambda x. m f (n f x)\\
> \mathrm{MULT} &= \lambda m. \lambda n. \lambda f. m (n f)
> \end{align*}
> $$
> Let's verify `PLUS`! To avoid drowning in $f$'s and $x$'s, $\alpha$-rename $m=\lambda g.\lambda y.g^my$ and $n=\lambda h.\lambda z.h^nz$, then substitute:
> $$
> \begin{align*}
> &((\mathrm{PLUS})(\lambda g.\lambda y.g^my))(\lambda h.\lambda z.h^nz) \\
> &=\left(\left( \lambda m. \lambda n. \lambda f. \lambda x. m f (n f x)\right) (\lambda g.\lambda y.g^my)\right)(\lambda h.\lambda z.h^nz) \\
> &=\left( \lambda n. \lambda f. \lambda x. ( \lambda g.\lambda y.g^my ) f (n f x)\right) (\lambda h.\lambda z.h^nz) \qquad \beta\text{-reduction for }m\\
> &= \lambda f. \lambda x. ( \lambda g.\lambda y.g^my ) f ((  \lambda h.\lambda z.h^nz ) f x)  \qquad \beta\text{-reduction for }n\\
> &= \lambda f. \lambda x. ( \lambda y.f^my )  ((  \lambda h.\lambda z.h^nz ) f x)  \qquad \beta\text{-reduction for }g\\
> &= \lambda f. \lambda x. ( \lambda y.f^my )  ((  \lambda z.f^nz )  x)  \qquad \beta\text{-reduction for }h\\
> &= \lambda f. \lambda x. ( \lambda y.f^my )  (  f^nx )  \qquad \beta\text{-reduction for }z\\
> &= \lambda f. \lambda x.   f^m   (  f^nx )  \qquad \beta\text{-reduction for }y\\
> &= \lambda f. \lambda x.   f^{m+n}   x  
> \end{align*}
> $$
> That's the exact Church numeral for $m+n$! Suitably bored readers can verify that $\mathrm{MULT}$ produces $mn$ (iterating "$n$-fold application" $m$ times!).

### What I Really Want to Say Is...

Here we already see a deep philosophical gap between FP and IP: in an imperative / Turing-machine world, raw memory cells have no intrinsic relationship to one another. In $\lambda$-calculus, data (like Church numerals) is *born* carrying its own structural recursion and order. Even better, look at how Church encoded Booleans `True` and `False`: in imperative code, Booleans exist to choose between `then` and `else` branches. Think of the `then` and `else` branches as two values $p$ and $q$: `True` is the selector that takes $(p, q)$ and picks $p$, namely $\lambda p.\lambda q.p$; `False` takes $(p, q)$ and picks $q$, namely $\lambda p.\lambda q.q$. Now $\alpha$-rename $p \mapsto f$ and $q \mapsto x$: `False` is $\lambda f.\lambda x.x$—**identical symbol-for-symbol to the Church numeral $0$!** Representing `False` as `0` isn't a C hack—it was ordained by the ancestors!

That's the core intuition I wanted to share today: functional programming, inheriting its DNA from $\lambda$-calculus, bakes structural invariants directly into how data is constructed. One reason FP tends to eliminate whole classes of bugs is that it restricts arbitrary degrees of freedom at the root ($1$ can only ever be the successor of $0$). And as every mathematician knows, when a construction is *canonical*—often the *unique* well-typed thing you can possibly write—it's almost guaranteed to be right before you even run it (*I mean, what else could you do?*).

"Wait—what about **recursion**?!"

That's slightly orthogonal to the philosophical point above, yet far too fun to leave out—so here it is as an appendix, for completeness.

### Appendix 1: Recursion and the Y Combinator

Even if you've never written FP, you've probably heard of *Y Combinator* (and no, not the startup accelerator—though that's where Paul Graham got the name!). The Y combinator solves a seemingly impossible puzzle: **how do you write a recursive function when functions don't have names?**

In Python, recursion cheats by using a global name:

```python
def fact(n):
  if n == 0: return 1
  return n * fact(n-1)  # Finds itself via the name "fact"
```

In pure $\lambda$-calculus, every function is anonymous. **How can a nameless function call itself inside its own body?** What we want is a higher-order fixed-point operator $Y$ such that feeding any step-function $F$ into $Y$ executes $F$ *while handing $F$ a fresh copy of $YF$ itself* for any recursive call—in equation form:
$$YF = F(YF)$$

To pull that off, we need self-replication. Look at the famous $\Omega$ combinator: $(\lambda x. x x) (\lambda x. x x)$. One $\beta$-reduction substitutes the right copy into $x x$, yielding $(\lambda x. x x) (\lambda x. x x)$ right back—an eternal self-cloning loop! Now just wrap $f$ around the self-application:
$$Y = \lambda f. (\lambda x. f (x x)) (\lambda x. f (x x))$$

Watch what happens when we apply $Y$ to $F$:
1. $Y F = (\lambda x. F (x x)) (\lambda x. F (x x))$
2. Perform one $\beta$-reduction (plugging the right-hand term into $x$ on the left):
3. We get $F \big( (\lambda x. F (x x)) (\lambda x. F (x x)) \big)$.
4. Look inside the outer parentheses—that expression is literally $Y F$ again!
5. Hence $Y F = F (Y F)$, exactly as desired!

### Appendix 2: Combinatory Logic

Remember our earlier tease: in a pure world of functions, do we even need *variables* like $x$? Haskell Curry proved that **we really don't need variables at all**—at the tiny price of naming *three* primitive combinators (actually, just *two* of them suffice!):

> [!note]
> Seasoned Haskell programmers love (and dread) **point-free style**—writing functions without ever mentioning their arguments, like `add1 = (+1)` instead of `add1 x = x + 1`. Combinatory logic is point-free style taken to its logical extreme!

Define three combinators:
1. $I x = x$, i.e. $I = \lambda x.x$ (**Identity**)
2. $K x y = x$, i.e. $K = \lambda x.\lambda y.x$ (**Constant** — takes two arguments, keeps the first, discards the second)
3. $S f g x = f x (g x)$, i.e. $S = \lambda f.\lambda g.\lambda x. f x (g x)$ (**Substitution** — distributes the third argument $x$ to both $f$ and $g$, then applies one to the other)

Haskell Curry proved that **$S$ and $K$ alone are Turing-complete**: *every* $\lambda$-term can be translated into a variable-free tree of $S$'s and $K$'s!

> [!note]
> Conversely, $\lambda$-calculus trivially expresses $S$, $K$, and $I$ as above—checking completeness in the other direction is left as an exercise to suitably bored readers.

### Appendix to Appendix 2

1. How do you build $I$ out of just $S$ and $K$? A classic warmup: $I = S K K$ (since $S K K x = K x (K x) = x$!).
2. How do you express $\Omega$ (infinite loop)? With $D = S I I$ (so $D x = I x (I x) = x x$), $\Omega = D D = (S I I)(S I I)$.
3. How do you express the $Y$ combinator? $Y = S (K (S I I)) (S (S (K S) K) (K (S I I)))$.

> [!note] Why Bother With This?
> An expression like $S(K(SII))\dots$ isn't meant for humans to read—its payoff is foundational and practical:
> - **Eliminating bound variables:** It proves variable names are mere human scaffolding; computation at bottom is pure **structural rewiring**.
> - **Compiler implementation:** Functional compilers (including early lazy functional abstract machines like the SKI / G-machine and **supercombinator** compilation) compile nested lambdas into combinators precisely so the runtime never has to juggle variable capture or deep lexical environments!
>
> Those chains of $S$'s and $K$'s are the atomic logic LEGO bricks underneath functional programming.
