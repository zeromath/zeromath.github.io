---
title: "Topology and Prime Numbers"
date: 2019-03-03 22:33:41
updated: 2024-11-17 14:00:55
categories: Math
tags:
  - Math
  - Topology
mathjax: true
---

One of the defining hallmarks of mathematics is relentless abstraction. When a theorem holds in a familiar setting, you often don't realize how much extra structure you carried along that wasn't actually needed—abstraction strips away the noise and reveals the exact properties that make a theorem tick. Topology is a prime example: by abstracting the notion of an "open set," it grew into a vast and breathtaking subject. In this post, I'd like to introduce the basic idea of topology—and show how topology can prove that there are infinitely many prime numbers.

<!-- more -->

## Open Sets and Neighborhoods

As mentioned above, topology is the abstraction of "open sets." So what is an open set? Everyone learns about intervals in high school: an open interval looks like $(1,2)$, whereas a closed interval looks like $[1,2]$. On the real number line $\mathbb{R}$, the open sets are precisely arbitrary unions of open intervals. Is that all there is to it? Why care about such a concept? To answer that, let's introduce a closely related notion: a *neighborhood*.

Simply put:

<div class="theorem">Definition

An open set containing a point is called a *neighborhood* of that point.
</div>

For instance, $(0,1)$ is a neighborhood of $0.5$, and $(-\infty,\infty)$ is a neighborhood of every real number. Granted, $(-\infty,\infty)$ doesn't look very "nearby"—but *as long as it satisfies the definition*, it counts as a neighborhood! True to its name, the concept of neighborhood encodes "nearness" among points. Intuitively, if two points $A$ and $B$ are very close ("neighbors"), then "many" neighborhoods of $A$ will also contain $B$; if they are far apart, "fewer" neighborhoods of $A$ will contain $B$. Of course, on the real line there are infinitely many open intervals containing any two points (in fact, the cardinalities are equal), so we can't naively count them. Setting strict cardinality aside, though, we still feel there are fewer connected open intervals containing both $0$ and $1$ than containing both $0$ and $0.5$—because every interval of the first kind automatically belongs to the second! Think of neighborhoods as social circles: if Alice and Bob are close friends, their circles overlap heavily; if they barely know each other, the overlap is much smaller.

Now let's revisit $(1,2)$ versus $[1,2]$. The obvious difference is that $1$ and $2$ belong to $[1,2]$ but not to $(1,2)$. Those two points have an important name: *boundary points*. What characterizes a boundary point?

<div class="theorem">Definition
A point is a *boundary point* of a set if and only if every neighborhood of that point contains at least one point inside the set and at least one point outside the set.
</div>

Don't let the abstract phrasing intimidate you—let's test it on $1$ and $[1,2]$. Any open set containing $1$ must contain some number slightly less than $1$ (which lies outside $[1,2]$), and it obviously contains $1 \in [1,2]$ itself. So the definition holds! Once you picture it, it's completely intuitive—just like a border line drawn down the middle of a shared school desk: right along the line, any small circle around a point overlaps both your territory and your deskmate's; strictly inside your side, you can draw a small circle that stays completely within your territory!

Open sets are precisely those sets that contain none of their boundary points. If a point $x$ lies in $U$ and is *not* a boundary point of $U$, what does the negation of the boundary condition say? There exists at least one neighborhood of $x$ completely contained inside $U$! That brings us to the general characterization of open sets 🎉🎉🎉:

<div class="theorem">Definition
A set $U$ is *open* if every point of $U$ has a neighborhood completely contained in $U$.
</div>

Wait a second—hold everything! Wasn't "neighborhood" defined using "open set"?! And now we're defining "open set" using "neighborhood"?! Are you pulling my leg? If you caught that, you've been reading carefully! Yes, that would be a circular definition—like the chicken 🐔 and the egg 🥚, one has to come first. Mathematicians resolved this cleanly: since we have to define one of them first, we simply *declare* which subsets are open by specifying the entire collection of open sets outright! Think of $\mathscr{B}$ below as a database listing every open set in the space $X$: want to know if a subset is open? Just run a `SELECT` query against $\mathscr{B}$! Of course, not just any random collection of subsets qualifies—the database $\mathscr{B}$ must obey three axioms:

<div class="theorem">Definition
A *topology* on a set $X$ is a collection $\mathscr{B}$ of subsets of $X$ (whose members are called *open sets*) satisfying:

1. Both the whole space and the empty set belong to $\mathscr{B}$: $X\in \mathscr{B}$ and $\emptyset\in\mathscr{B}$.
2. The union of any (possibly infinite) family of sets in $\mathscr{B}$ belongs to $\mathscr{B}$.
3. The intersection of any finite family of sets in $\mathscr{B}$ belongs to $\mathscr{B}$.

A set $X$ equipped with a topology $\mathscr{B}$ is called a *topological space*.
</div>

At first glance it looks intimidating—arbitrary unions on one hand, *finite* intersections on the other. Let's unpack why: Axiom 1 is a harmless boundary convention. Axiom 2 comes directly from our observation that an open set is the union of neighborhoods of each of its points—generally an infinite union—so arbitrary unions of open sets had better remain open! (In fact, thanks to Axiom 2, we often don't even list every open set in $\mathscr{B}$; instead we specify a smaller collection closed under finite intersections—a *basis*—and generate all open sets by taking arbitrary unions.) What about Axiom 3—why not allow infinite intersections? Because even for ordinary open intervals on $\mathbb{R}$, an infinite intersection of open sets need not be open: for instance, $\bigcap_{n=1}^{\infty} (-\frac{1}{n}, 1+\frac{1}{n}) = [0,1]$. Since topology abstracts our prototype of open intervals, we must not demand an axiom that our motivating example violates!

What about *closed sets*? Easy: a subset of a topological space is *closed* if its complement is open. Taking complements in the three axioms immediately yields the dual characterization: $X$ and $\emptyset$ are closed; arbitrary intersections of closed sets are closed; finite unions of closed sets are closed.

Wait—weren't $X$ and $\emptyset$ *open*? How can they also be *closed*?! Our intuition from intervals whispers that "open" and "closed" should be opposites—and indeed, a nonempty bounded interval on $\mathbb{R}$ cannot be both open and closed. But that's a special property (connectedness!) of the Euclidean line, *not* a law of general topology. **Crucial warning:** "closed" does *not* mean "not open"! "Closed" simply means "its complement is open." A set can easily be both open and closed ("clopen")—that just means both it and its complement are open (as with $X$ and $\emptyset$). What *is* genuinely a contradiction is for a set to be **both closed and not closed**!

## Examples of Topological Spaces

Let's test the axioms on a few examples. First, our motivating example on $\mathbb{R}$, where open sets are *arbitrary unions of open intervals (including the empty union $\emptyset$)*. Axiom 1 holds since $\mathbb{R}=(-\infty,\infty)$ and $\emptyset$ are included. Axiom 2 holds automatically because a union of unions of open intervals is still a union of open intervals. For Axiom 3 (finite intersections), we use standard set-theoretic distributivity:

<div class="theorem">Lemma
For families of sets $\{A_i\}$ and $\{B_j\}$, we have $(\bigcup_i A_i)\cap (\bigcup_j B_j)=\bigcup_{i,j} (A_i\cap B_j)$.
</div>

<div class="proof">Proof: The right-hand side is clearly contained in the left-hand side. Conversely, if $x$ belongs to the left-hand side, then $x\in \bigcup_i A_i$ gives some index $i_0$ with $x\in A_{i_0}$, and $x\in \bigcup_j B_j$ gives some $j_0$ with $x\in B_{j_0}$. Hence $x\in A_{i_0}\cap B_{j_0}$, which lies in the right-hand side. $\blacksquare$
</div>

Since the intersection of two open intervals is either empty or an open interval, the lemma shows the intersection of two open sets is open, and induction extends this to any finite intersection. This topology on $\mathbb{R}$ is the *Euclidean topology*.

Our next two examples feel slightly... cheeky. On any set $X$, we can take $\mathscr{B}=\{X,\emptyset\}$—the bare minimum required by Axiom 1! You can easily check all three axioms; this is the *trivial (indiscrete) topology*. At the opposite extreme, we can take $\mathscr{B}$ to be the power set of all subsets of $X$ (e.g. if $X=\{1,2\}$, then $\mathscr{B}=\{\emptyset,\{1\},\{2\},\{1,2\}\}$). This is the *discrete topology*, under which *every* subset is simultaneously open and closed (again, zero contradiction!).

Is there a more interesting non-Euclidean topology on $\mathbb{R}$? Yes! Call a subset of $\mathbb{R}$ *cofinite* if its complement in $\mathbb{R}$ is finite—in plain English, punch finitely many holes out of the real line and what remains is cofinite. Defining the open sets to be $\emptyset$ together with all cofinite subsets yields the *cofinite topology*. Over an infinite field on the affine line, this coincides with a topology central to algebraic geometry—the *Zariski topology*. Notice its striking feature: the proper closed subsets are *precisely the finite sets*! Consequently, in this topology, no proper infinite subset can ever be closed.

## The Infinitude of Primes

Now for the second half of our title: the infinitude of prime numbers. Of course, Euclid already proved this in the *Elements*: suppose there were only finitely many primes $p_1,\ldots,p_n$, and consider $N=p_1\cdots p_n + 1$. Since $N$ leaves remainder $1$ upon division by every $p_i$, any prime factor of $N$ must be a prime outside our list—contradiction!

In 1955, [Hillel Furstenberg](https://en.wikipedia.org/wiki/Hillel_Furstenberg) (while still an undergraduate!) published a charming topological proof of the infinitude of primes. To do topology on the integers $\mathbb{Z}$, we must define open sets. For integers $a \ge 1$ and $b \in \mathbb{Z}$, let
$$S(a,b)=\{ a n+b \mid n\in \mathbb{Z} \}=a\mathbb{Z} +b$$
denote the *two-sided* arithmetic progression through $b$ with common difference $a$—for instance, $S(1,100)=\mathbb{Z}$ and $S(2,4)$ is the set of all even integers. Define $\mathscr{B}$ on $\mathbb{Z}$ to consist of $\emptyset$ together with arbitrary unions of progressions $S(a,b)$. Let's verify the three topology axioms carefully:

1. **Axiom 1:** $\emptyset\in\mathscr{B}$ by definition, and $\mathbb{Z}=S(1,0)\in\mathscr{B}$.
2. **Axiom 2:** Arbitrary unions of unions of $S(a,b)$'s are still unions of $S(a,b)$'s, so $\mathscr{B}$ is closed under arbitrary unions.
3. **Axiom 3:** By induction, it suffices to check that the intersection of two open sets $A=\bigcup_i S(a_i,b_i)$ and $B=\bigcup_j S(c_j,d_j)$ lies in $\mathscr{B}$. Applying our distributive lemma gives $A\cap B = \bigcup_{i,j} (S(a_i,b_i)\cap S(c_j,d_j))$. Just as in the Euclidean case, we are done if we check the intersection of two basic progressions:

<div class="theorem">Lemma
$S(a,b)\cap S(c,d)$ is either $\emptyset$ or of the form $S(e,f)$.
</div>

<div class="proof">Proof: If $S(a,b)\cap S(c,d)=\emptyset$, there is nothing to prove. Otherwise, pick some $f\in S(a,b)\cap S(c,d)$ and let $e = \operatorname{lcm}(a,c)$. We claim $S(a,b)\cap S(c,d)=S(e,f)$. Every multiple of $e$ is a multiple of both $a$ and $c$, so the right-hand side is contained in the left. Conversely, if $x\in S(a,b)\cap S(c,d)$, then $x-f$ is divisible by both $a$ and $c$, hence divisible by their least common multiple $e$, so $x\in S(e,f)$. Q.E.D. 🎉🎉🎉 $\blacksquare$
</div>

Having verified that $\mathscr{B}$ is a genuine topology on $\mathbb{Z}$, we need just two quick observations:

1. **No nonempty finite set is open (equivalently, the complement of a nonempty finite set cannot be closed):** Every nonempty open set contains at least one arithmetic progression $S(a,b)$, which is infinite!
2. **Every arithmetic progression $S(a,b)$ is both open and closed:** Open by definition! And why closed? Partition $\mathbb{Z}$ by remainders modulo $a$: $\mathbb{Z}=\bigcup_{i=0}^{a-1} S(a,b+i)$. Thus the complement of $S(a,b)$ is $\bigcup_{i=1}^{a-1} S(a,b+i)$, which is a union of open sets, hence open! Therefore $S(a,b)$ is closed.

Here comes the punchline! Consider the identity
$$
\mathbb{Z}\setminus \{\pm 1\} = \bigcup_{p\text{ prime}} S(p,0)
$$
Indeed, every integer other than $1$ and $-1$ is divisible by at least one prime $p$, so it belongs to $S(p,0)=p\mathbb{Z}$. By Observation 1, the left-hand side (the complement of the finite set $\{-1,1\}$) is **definitely not closed**. Now *suppose for contradiction that there were only finitely many primes*: then the right-hand side would be a *finite* union of closed sets $S(p,0)$ (Observation 2), and hence **closed**! As we emphasized earlier, a set is allowed to be both open and closed—but it can never be **both closed and not closed**. Contradiction! Therefore, there are infinitely many prime numbers!

## References

1. [Euclid's theorem](https://en.wikipedia.org/wiki/Euclid%27s_theorem)
2. [Furstenberg's proof of the infinitude of primes](https://en.wikipedia.org/wiki/Furstenberg%27s_proof_of_the_infinitude_of_primes)
