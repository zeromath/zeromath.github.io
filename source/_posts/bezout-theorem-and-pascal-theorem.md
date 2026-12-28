---
title: "Bézout's Theorem and Pascal's Theorem"
date: 2019-03-05 15:51:51
updated: 2024-11-17 13:27:45
categories: Math
tags:
  - Math
  - Algebraic Geometry
mathjax: true
---

In this post, I'd like to introduce a classic theorem in algebraic geometry—Bézout's theorem—along with one of its delightful corollaries: Pascal's theorem. Let's appreciate the power of abstraction together: proving a plane geometry theorem without needing to draw auxiliary lines!

<!-- more -->

## Pascal's Theorem

Pascal's theorem states that if a hexagon is inscribed in a conic section, then the three intersection points of its three pairs of opposite sides are collinear. When the conic is a circle, it looks like the (painfully ugly) diagram below:

![Pascal's theorem](pascal.png)

There are many proofs of this theorem. For instance, one can prove the circle case using Menelaus's theorem (see [Pascal's theorem](https://en.wikipedia.org/wiki/Pascal%27s_theorem)). Folks who did math competitions might have even proved it themselves. Since any non-degenerate conic can be projectively transformed into a circle, the statement holds for arbitrary conics.

When the conic degenerates into a pair of intersecting lines, Pascal's theorem specializes to Pappus's hexagon theorem:

![Pappus's theorem](pappus.png)

This theorem also boasts numerous classic proofs. In the combinatorics courses I took during my PhD alone, I saw several different ones—most recently a proof via Grassmann–Cayley algebra (another great topic to chat about someday). The picture above is a screenshot directly from my own lecture notes for that course.

What I want to explore today, however, is not any of these "brute-force calculation" proofs. Instead, I'll present a proof using abstract mathematical machinery. Once again, we will witness the power of abstraction in mathematics!

## Algebraic Geometry

You've probably heard that algebraic geometry is a major area of modern mathematical research. But what *is* algebraic geometry, really? And how does it differ from the undergraduate "Algebra and Geometry" course we took in college?

![middle-AG](middle-AG.JPG)

Broadly speaking, algebraic geometry studies the zeros of polynomials. The set of all zeros of a polynomial (or family of polynomials) is called an *algebraic variety*. As a simple example, any single point on the real number line $\mathbb{R}$ is an algebraic variety—for instance, $x=1$ is the zero locus of $x-1=0$. Similarly, any finite set of points is an algebraic variety: the 5 points $0,1,2,3,4$ form the zero locus of the polynomial $x(x-1)(x-2)(x-3)(x-4)$. The circle mentioned earlier is also an algebraic variety: recall that the unit circle in $\mathbb{R}^2$ is given by $x^2+y^2=1$, which is the zero locus of $x^2+y^2-1$. Naturally, any line in the plane is an algebraic variety too. In fact, analogous to finite sets of points in 1D, the union of any finite collection of lines is also an algebraic variety—it is cut out by the product of the linear polynomials defining each line! Of course, taking a finite union feels a bit silly: you're just placing several separate pieces next to each other. Indeed, it differs fundamentally from a single line or a single circle. Mathematicians capture this distinction with the notion of *(ir)reducibility*. Roughly speaking, a variety like a single line or circle that forms one coherent piece and cannot be decomposed into a finite union of smaller proper subvarieties is called an *irreducible* algebraic variety; a union of several irreducible pieces is called a *reducible* algebraic variety.

Another crucial invariant is the *degree* of an algebraic variety. Roughly speaking, if a hypersurface is cut out by a (square-free) polynomial, its degree is the degree of that polynomial. Why does degree matter? In 1D, the degree of a polynomial essentially tells you how many points the variety has. There is one catch: what about repeated roots? For example, $(x-1)^2$ is a quadratic polynomial, yet it has only "one" zero, $x=1$. That's where *multiplicity* comes in: although $x=1$ is the unique root, it appears *twice*! Counted with multiplicity, the degree equals the number of points. In 2D things look different—whether a polynomial has degree $1$, $2$, or $100$, its zero locus typically has infinitely many points. Still, degree controls the geometry: in 2D, a degree-1 polynomial can only cut out a line; if you want a genuinely curved conic, you need degree at least $2$.

The final piece of the puzzle 🧩 is the choice of ambient space. Notice that $x-1=0$ defines a *point* in 1D space $\mathbb{R}$, whereas the exact same polynomial $x-1=0$ defines a *line* in 2D space $\mathbb{R}^2$! So which ambient space we work in matters enormously. In fact, we will work in neither $\mathbb{R}$ nor $\mathbb{R}^2$! Skipping $\mathbb{R}$ is obvious—we want to prove a theorem of plane geometry (readers interested in 1D plane geometry are welcome to pursue it on their own 😂). Why not $\mathbb{R}^2$, though? You may have heard of *projective space*. The idea is simple: in the Euclidean plane, any two distinct lines either intersect or are parallel 🍌. Wouldn't life be nicer if *every* pair of distinct lines in the plane intersected? What about parallel lines? No problem—we simply adjoin "points at infinity" where parallel lines meet! The projective plane $\mathbb{P}^2$ is obtained from $\mathbb{R}^2$ (or $\mathbb{C}^2$, technically, so we don't miss complex roots!) by adding all points at infinity. Both Pascal's theorem and Pappus's theorem naturally live in projective space—in particular, parallel opposite sides simply meet at a point at infinity!

## Bézout's Theorem

We are finally ready to state a (wildly simplified) version of Bézout's theorem.

<div class="theorem">Theorem
Let $X$ be an algebraic curve in the projective plane (a projective variety of dimension $1$), with degree $\deg(X)$. Let $Y$ be another projective curve defined by a homogeneous polynomial $f$, so $\deg(Y)=\deg(f)$. Assume further that no irreducible component of $X$ (for instance, a line contained in $X$) is completely contained in $Y$. Then Bézout's theorem says (counting intersection points with multiplicity, over an algebraically closed field):
$$
\deg(X\cap Y) = \deg(X)\cdot \deg(Y) = \deg(X)\cdot \deg(f)
$$
</div>

<div class="proof">Proof:
Proving this is impossible—impossible in this blog post, anyway. I don't know how to explain the full proof concisely here, so I can only explain its corollaries to get by. Doing math alone gets lonely, and everyone reading these ramblings is so talented and supportive—I just love writing random math posts! 😂
</div>

All jokes aside, a rigorous proof uses foundational algebraic geometry: projective varieties (beyond my cartoon sketch above), coordinate rings / homogeneous coordinate rings, Hilbert polynomials, exact sequences... So let's jump straight to the corollary promised in the title 🍪: Pascal's theorem!

<div class="theorem">Corollary
Let $X\subset \mathbb{P}^2$ be a conic (circle, ellipse, hyperbola, pair of lines...), so $\deg(X)=2$. Choose six distinct points $A,B,C,D,E,F$ in order along $X$ forming an inscribed hexagon $ABCDEF$ (such that no three vertices lie on a component of $X$ in the degenerate case). Let the three pairs of opposite sides meet at $P=\overline{AB}\cap \overline{DE}$, $Q=\overline{BC}\cap \overline{EF}$, and $R=\overline{CD}\cap \overline{FA}$ (parallel sides meet at points at infinity in $\mathbb{P}^2$). Then $P, Q, R$ are collinear.
</div>

![the proof of Pascal's theorem](pascal-proof.png)

<div class="proof">Proof:
This time it's a real proof! Consider two "cubic curves": $X_1=\overline{AB}\cup\overline{CD}\cup \overline{EF}$ and $X_2=\overline{BC}\cup\overline{DE}\cup \overline{FA}$. Quick-eyed readers will immediately notice: aren't those just two triples of lines?! Recall that the union of three lines is cut out by the product of their three linear defining equations—and a product of three linear polynomials is a cubic homogeneous polynomial. So $X_1$ and $X_2$ really are cubic curves! Let $f_1$ be the cubic polynomial defining $X_1$, and $f_2$ the cubic polynomial defining $X_2$.

First, none of these six lines coincides with another, so we may apply Bézout's theorem to $X_1$ and $X_2$: their intersection has degree $\deg(X_1)\cdot\deg(X_2)=3\times 3=9$. Since no two of the lines coincide, their intersection consists of isolated points, giving $9$ intersection points! Better yet, we already know all $9$ of them: they are precisely $A,B,C,D,E,F,P,Q,R$. Thus both $f_1$ and $f_2$ vanish at all nine points.

Next, pick any point $S \in X$ distinct from the six vertices $A,B,C,D,E,F$. We claim there exist scalars $a,b$, not both $0$, such that $a\cdot f_1(S)+b\cdot f_2(S)= 0$. Indeed, if $f_1(S)=f_2(S)=0$, we can just take $a=b=1$. Otherwise at least one of $f_1(S)$ or $f_2(S)$ is nonzero, so setting $a=f_2(S)$ and $b=-f_1(S)$ gives $a\cdot f_1(S)+b\cdot f_2(S) = f_2(S)f_1(S)-f_1(S)f_2(S) = 0$.

Now let $X'$ be the zero locus of the cubic polynomial $af_1+bf_2$. Since $A,B,C,D,E,F$ are zeros of both $f_1$ and $f_2$, they are automatically zeros of $af_1+bf_2$, and by construction $S$ is a zero as well! Hence $X'\cap X$ contains at least the $7$ distinct points $\{A,B,C,D,E,F,S\}$! Yet $\deg(X')=\deg(af_1+bf_2)=3$ and $\deg(X)=2$, so Bézout's theorem predicts $\deg(X'\cap X)=3\times 2=6$. Seven points in an intersection of degree six—Bézout's theorem is broken! The edifice of mathematics has collapsed! (Just kidding 😂)

Hold on—to contradict Bézout's theorem, the hypotheses of Bézout's theorem would have to hold! The failure of the conclusion tells us that one of its hypotheses *must* be violated. Looking back, what could possibly fail? Precisely our *extra assumption that no irreducible component of $X$ is completely contained in $X'$*! Therefore, $X$ must have an irreducible component contained in $X'$. (In the non-degenerate case $X$ itself is irreducible, and even when $X$ is a pair of lines in Pappus's theorem, each line already has $3$ of the vertices plus $S$ on one of them, forcing the whole conic $X$ into $X'$.) Thus $X$ is entirely contained in $X'$! That means $af_1+bf_2$ factors, and geometrically $X'=X\cup L$ for some remaining curve $L$.

Since degrees add across unions of components, $\deg(X')=3$ and $\deg(X)=2$ give, by elementary-school arithmetic, $\deg(L)=3-2=1$. And as we noted earlier, a degree-$1$ curve in $\mathbb{P}^2$ can only be a line! Thus $L$ is a straight line.

Finally, notice that $P,Q,R$ are also common zeros of $f_1$ and $f_2$, hence zeros of $af_1+bf_2$, so $P,Q,R \in X'=X\cup L$. Since $P,Q,R$ do not lie on the conic $X$ (in general position; a continuity/multiplicity check handles tangencies), they have nowhere else to go—all three must lie on the line $L$! In other words, $P,Q,R$ are collinear! 🎉🎉🎉 $\blacksquare$
</div>

## Afterword

The proof above comes from Theorem 6.2.5 of [Andreas Gathmann](https://www.mathematik.uni-kl.de/en/agag/people/head/prof-dr-andreas-gathmann/)'s [Algebraic Geometry lecture notes](https://www.mathematik.uni-kl.de/~gathmann/class/alggeom-2002/alggeom-2002.pdf). The first time I learned it, I was genuinely blown away—I never imagined that abstract algebraic geometry could deliver such an effortlessly clean proof of a concrete, classical theorem of plane geometry! Ever since then, I've wanted to write it up and share it. Today that wish is finally fulfilled. Thank you for reading all the way to the end 🙏.

## References

1. [Pascal's theorem](https://en.wikipedia.org/wiki/Pascal%27s_theorem)
2. [Pappus's hexagon theorem](https://en.wikipedia.org/wiki/Pappus%27s_hexagon_theorem)
3. [Bézout's theorem](https://en.wikipedia.org/wiki/B%C3%A9zout%27s_theorem)
4. [Andreas Gathmann's Algebraic Geometry Notes](https://www.mathematik.uni-kl.de/~gathmann/class/alggeom-2002/alggeom-2002.pdf)
