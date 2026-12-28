---
title: "Le théorème de Bézout et le théorème de Pascal"
date: 2019-03-05 15:51:51
updated: 2024-11-17 13:27:45
categories: Math
tags:
  - Math
  - Algebraic Geometry
mathjax: true
---

Dans cet article, j'aimerais vous présenter un grand classique de la géométrie algébrique — le **théorème de Bézout** — ainsi que l'un de ses corollaires les plus élégants : le **théorème de Pascal**. Admirons ensemble la puissance de l'abstraction : démontrer un théorème de géométrie plane sans tracer la moindre droite auxiliaire !

<!-- more -->

## Le théorème de Pascal

Le théorème de Pascal affirme que si un hexagone est inscrit dans une conique, alors les trois points d'intersection de ses trois paires de côtés opposés sont alignés. Lorsque la conique est un cercle, cela ressemble à la figure (affreusement moche) ci-dessous :

![Pascal's theorem](pascal.png)

Il existe de nombreuses démonstrations de ce résultat. Par exemple, le cas du cercle se démontre à l'aide du théorème de Ménélaüs (voir [Théorème de Pascal](https://fr.wikipedia.org/wiki/Th%C3%A9or%C3%A8me_de_Pascal)), et les amateurs d'olympiades mathématiques l'ont peut-être déjà prouvé eux-mêmes. Toute conique non dégénérée étant projectivement équivalente à un cercle, l'énoncé reste vrai pour une conique quelconque.

Lorsque la conique dégénère en la réunion de deux droites sécantes, le théorème de Pascal devient le **théorème de l'hexagone de Pappus** :

![Pappus's theorem](pappus.png)

Lui aussi possède une foule de preuves classiques — rien que dans les cours de combinatoire suivis pendant mon doctorat, j'en ai croisé plusieurs, dont une très jolie via l'algèbre de Grassmann–Cayley (un excellent sujet pour un futur billet). L'image ci-dessus est directement tirée de mes propres notes de cours.

Mais l'objectif d'aujourd'hui n'est pas de passer par des calculs brutaux de coordonnées : nous allons déduire ces résultats d'un coup grâce aux outils abstraits de la géométrie algébrique !

## Qu'est-ce que la géométrie algébrique ?

Vous avez sans doute entendu dire que la géométrie algébrique est au cœur des mathématiques contemporaines. Mais de quoi s'agit-il au juste, et quelle est la différence avec le cours d'« Algèbre et Géométrie » de licence ?

![middle-AG](middle-AG.JPG)

En un mot, la géométrie algébrique étudie **les lieux d'annulation des polynômes**. L'ensemble des zéros communs d'un polynôme (ou d'une famille de polynômes) s'appelle une **variété algébrique**. Par exemple, n'importe quel point de la droite réelle $\mathbb{R}$, comme $x=1$ (zéro de $x-1=0$), est une variété algébrique ; tout ensemble fini de points, comme $\{0,1,2,3,4\}$ (zéros de $x(x-1)(x-2)(x-3)(x-4)$), l'est aussi. Dans le plan $\mathbb{R}^2$, le cercle unité $x^2+y^2=1$ est le lieu des zéros de $x^2+y^2-1$, et toute droite est également une variété algébrique. Mieux encore : la **réunion d'un nombre fini de droites** est encore une variété algébrique, découpée par le produit des polynômes du premier degré qui définissent chaque droite ! Bien sûr, juxtaposer un nombre fini d'objets est qualitativement très différent d'un cercle ou d'une droite unique : les mathématiciens appellent cela l'**irréductibilité**. Une variété d'un seul tenant qu'on ne peut pas écrire comme réunion finie de sous-variétés propres plus petites est dite *irréductible*, tandis qu'une réunion de plusieurs morceaux irréductibles est dite *réductible*.

Un second invariant fondamental est le **degré** d'une variété algébrique — pour une hypersurface définie par un polynôme sans facteur multiple, c'est simplement le degré de ce polynôme. En dimension $1$, le degré compte exactement le nombre de points… à condition de tenir compte de la **multiplicité** ! Ainsi $(x-1)^2$ est de degré $2$ bien qu'il n'ait qu'« un seul » zéro $x=1$, car cette racine apparaît **deux fois**. En dimension $2$, une courbe a généralement une infinité de points quel que soit son degré, mais le degré dicte sa géométrie : un polynôme de degré $1$ ne peut définir qu'une droite ; pour obtenir une vraie courbe comme une conique, il faut au moins le degré $2$.

Dernière pièce du puzzle 🧩 : le choix de l'**espace ambiant**. Le même polynôme $x-1=0$ définit un *point* dans $\mathbb{R}$, mais une *droite* dans $\mathbb{R}^2$ ! En réalité, nous n'allons travailler ni dans $\mathbb{R}$ ni dans $\mathbb{R}^2$ : pas dans $\mathbb{R}$ puisqu'on veut faire de la géométrie plane 😂, et pas dans $\mathbb{R}^2$ non plus parce que dans le plan euclidien, deux droites distinctes sont soit sécantes, soit parallèles 🍌. En rajoutant des « points à l'infini » là où se coupent les droites parallèles, on obtient le **plan projectif $\mathbb{P}^2$** (sur un corps algébriquement clos pour ne perdre aucune racine complexe), où **deux droites distinctes se coupent toujours** ! Les théorèmes de Pascal et de Pappus vivent naturellement dans $\mathbb{P}^2$ : deux côtés opposés parallèles se coupent simplement à l'infini.

## Le théorème de Bézout

Nous pouvons maintenant énoncer une version (extrêmement simplifiée) du théorème de Bézout.

<div class="theorem">Theorem
Soit $X$ une courbe algébrique du plan projectif $\mathbb{P}^2$, de degré $\deg(X)$, et soit $Y$ une autre courbe projective définie par un polynôme homogène $f$, de sorte que $\deg(Y)=\deg(f)$. Supposons en outre qu'**aucune composante irréductible de $X$ (par exemple une droite contenue dans $X$) ne soit entièrement contenue dans $Y$**. Alors (en comptant les points d'intersection avec multiplicité sur un corps algébriquement clos) :
$$
\deg(X\cap Y) = \deg(X)\cdot \deg(Y) = \deg(X)\cdot \deg(f)
$$
</div>

<div class="proof">Proof:
Le démontrer ici est hors de question — pas dans un billet de blog ! Comme je ne saurais pas résumer proprement toute la démonstration en trois lignes, je me console en expliquant ses corollaires. Faire des maths tout seul dans son coin est parfois solitaire, alors que les lecteurs par ici sont tous brillants et sympathiques — j'adore écrire ces petites notes ! 😂
</div>

Plus sérieusement, la preuve complète mobilise l'anneau de coordonnées homogènes, le polynôme de Hilbert et des suites exactes. Passons donc directement à la récompense promise dans le titre 🍪 : le théorème de Pascal !

<div class="theorem">Corollary
Soit $X\subset \mathbb{P}^2$ une conique (cercle, ellipse, hyperbole, couple de droites…), donc $\deg(X)=2$. Choisissons six points distincts $A,B,C,D,E,F$ sur $X$ formant un hexagone inscrit $ABCDEF$. Notons $P=\overline{AB}\cap \overline{DE}$, $Q=\overline{BC}\cap \overline{EF}$ et $R=\overline{CD}\cap \overline{FA}$ les points d'intersection des trois paires de côtés opposés dans $\mathbb{P}^2$. Alors $P, Q, R$ sont alignés.
</div>

![the proof of Pascal's theorem](pascal-proof.png)

<div class="proof">Proof:
Cette fois, on démontre vraiment ! Considérons deux « courbes cubiques » : $X_1=\overline{AB}\cup\overline{CD}\cup \overline{EF}$ et $X_2=\overline{BC}\cup\overline{DE}\cup \overline{FA}$. Les lecteurs attentifs auront tout de suite réagi : ce ne sont que deux réunions de trois droites ! Exactement : chacune est définie par le produit de trois formes linéaires, c'est-à-dire un polynôme homogène de degré $3$. Notons $f_1$ le polynôme cubique associé à $X_1$, et $f_2$ celui associé à $X_2$.

Tout d'abord, aucune de ces six droites n'est confondue avec une autre. Le théorème de Bézout s'applique donc à $X_1$ et $X_2$ : leur intersection est de degré $\deg(X_1)\cdot\deg(X_2)=3\times 3=9$, soit $9$ points d'intersection — que nous connaissons déjà tous : ce sont exactement $A,B,C,D,E,F,P,Q,R$ ! En particulier, $f_1$ et $f_2$ s'annulent tous deux en chacun de ces neuf points.

Choisissons maintenant un point quelconque $S \in X$ distinct des six sommets $A,B,C,D,E,F$. Il existe deux scalaires $a,b$ non tous deux nuls tels que $a\cdot f_1(S)+b\cdot f_2(S)= 0$ : en effet, si $f_1(S)=f_2(S)=0$, on prend $a=b=1$ ; sinon, il suffit de poser $a=f_2(S)$ et $b=-f_1(S)$, ce qui donne $a f_1(S)+b f_2(S) = f_2(S)f_1(S)-f_1(S)f_2(S) = 0$.

Soit $X'$ le lieu des zéros du polynôme cubique $af_1+bf_2$. Comme $A,B,C,D,E,F$ annulent $f_1$ et $f_2$, ils annulent $af_1+bf_2$, et par construction $S$ l'annule aussi ! Ainsi $X'\cap X$ contient au moins les $7$ points distincts $\{A,B,C,D,E,F,S\}$ ! Or $\deg(X')=3$ et $\deg(X)=2$, donc Bézout prédit $\deg(X'\cap X)=3\times 2=6$. Sept points dans une intersection de degré six — le théorème de Bézout s'effondre ! L'édifice des mathématiques est en ruines ! (Je plaisante 😂)

Une minute : si la conclusion du théorème de Bézout est mise en défaut, c'est nécessairement qu'**une de ses hypothèses n'est pas vérifiée** ! Et la seule hypothèse qui puisse tomber ici est notre *hypothèse supplémentaire qu'aucune composante irréductible de $X$ n'est contenue dans $X'$* ! Par conséquent, $X$ tout entière doit être contenue dans $X'$ (dans le cas lisse $X$ est irréductible, et même dans le cas dégénéré de Pappus où $X$ est formée de deux droites, le décompte des sommets et de $S$ force les deux droites à être dans $X'$). On peut donc écrire $X'=X\cup L$ pour une certaine courbe résiduelle $L$.

Comme le degré est additif sur les composantes, $\deg(X')=3$ et $\deg(X)=2$ entraînent, par une soustraction de niveau école primaire, $\deg(L)=3-2=1$. Or une courbe projective de degré $1$ est nécessairement **une droite** !

Enfin, $P,Q,R$ annulent tous les trois $f_1$ et $f_2$, donc aussi $af_1+bf_2$ : ils appartiennent à $X'=X\cup L$. Comme $P,Q,R$ ne sont pas situés sur la conique $X$ (en position générale), ils sont tous les trois forcés d'appartenir à la droite $L$ ! Autrement dit, $P,Q,R$ sont alignés ! 🎉🎉🎉 $\blacksquare$
</div>

## Épilogue

Cette démonstration est tirée du théorème 6.2.5 des [notes de géométrie algébrique](https://www.mathematik.uni-kl.de/~gathmann/class/alggeom-2002/alggeom-2002.pdf) d'[Andreas Gathmann](https://www.mathematik.uni-kl.de/en/agag/people/head/prof-dr-andreas-gathmann/). La première fois que je l'ai découverte, j'ai eu un véritable choc : jamais je n'aurais imaginé que la géométrie algébrique abstraite puisse offrir une preuve aussi limpide d'un théorème classique de géométrie plane ! Merci de m'avoir lu jusqu'au bout 🙏.

## Références

1. [Pascal's theorem](https://en.wikipedia.org/wiki/Pascal%27s_theorem)
2. [Pappus's hexagon theorem](https://en.wikipedia.org/wiki/Pappus%27s_hexagon_theorem)
3. [Bézout's theorem](https://en.wikipedia.org/wiki/B%C3%A9zout%27s_theorem)
4. [Andreas Gathmann — Algebraic Geometry Notes](https://www.mathematik.uni-kl.de/~gathmann/class/alggeom-2002/alggeom-2002.pdf)
