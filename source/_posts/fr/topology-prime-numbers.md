---
title: "Topologie et nombres premiers"
date: 2019-03-03 22:33:41
updated: 2024-11-17 14:00:55
categories: Math
tags:
  - Math
  - Topology
mathjax: true
---

L'une des grandes forces motrices des mathématiques est l'abstraction. Lorsqu'un théorème est vrai dans un cadre familier, on utilise souvent sans s'en rendre compte beaucoup plus de structure que nécessaire ; l'abstraction permet d'isoler exactement les hypothèses qui font fonctionner la preuve. La **topologie** en est un merveilleux exemple : en distillant la notion d'« ouvert », elle a donné naissance à une théorie grandiose. Dans ce billet, j'aimerais introduire les idées de base de la topologie — puis montrer comment prouver topologiquement qu'il existe une infinité de nombres premiers !

<!-- more -->

## Ouverts et voisinages

Au lycée, on découvre les intervalles de la droite réelle $\mathbb{R}$ : les intervalles ouverts comme $(1,2)$ et les intervalles fermés comme $[1,2]$. En fait, les ouverts usuels de $\mathbb{R}$ sont exactement les réunions quelconques d'intervalles ouverts. Pour comprendre l'intérêt de cette notion, introduisons celle de **voisinage**.

<div class="theorem">Definition

On appelle *voisinage* d'un point tout ensemble ouvert qui contient ce point.
</div>

Par exemple, $(0,1)$ est un voisinage de $0.5$, et $(-\infty,\infty)$ est un voisinage de n'importe quel réel — même s'il n'a pas l'air très « proche », *dès lors qu'il satisfait la définition*, c'est un voisinage ! Intuitivement, les voisinages codent la proximité entre points : plus deux points $A$ et $B$ sont proches, plus ils partagent de voisinages communs, un peu comme deux amis proches partagent davantage de cercles sociaux que deux parfaits inconnus (par exemple, tout intervalle ouvert connexe contenant $0$ et $1$ contient automatiquement $0$ et $0.5$, mais pas l'inverse).

Revenons à $(1,2)$ et $[1,2]$ : la différence tient aux extrémités $1$ et $2$, qui appartiennent au second mais pas au premier. Ces points s'appellent des **points frontières**.

<div class="theorem">Definition
Un point est un *point frontière* d'un ensemble si et seulement si tout voisinage de ce point contient au moins un point de l'ensemble et au moins un point hors de l'ensemble.
</div>

Vérifions-le pour $1$ et $[1,2]$ : tout ouvert contenant $1$ contient nécessairement un réel strictement inférieur à $1$ (donc hors de $[1,2]$), tout en contenant $1 \in [1,2]$. C'est exactement comme la ligne de démarcation tracée au milieu d'un pupitre d'écolier : sur la ligne, le moindre petit disque empiète sur les deux territoires ; strictement de votre côté, vous pouvez tracer un petit disque entièrement chez vous !

Les ensembles ouverts sont précisément ceux qui ne contiennent aucun de leurs points frontières, ce qui équivaut à dire que chaque point $x \in U$ possède un voisinage entièrement contenu dans $U$ 🎉🎉🎉 :

<div class="theorem">Definition
Un ensemble $U$ est *ouvert* si chacun de ses points possède un voisinage entièrement contenu dans $U$.
</div>

Minute papillon ! N'a-t-on pas défini « voisinage » à l'aide d'« ouvert », avant de définir « ouvert » à l'aide de « voisinage » ?! C'est le paradoxe de la poule 🐔 et de l'œuf 🥚 ! Les mathématiciens tranchent la circularité avec élégance : on **décrète axiomatiquement** dès le départ la base de données $\mathscr{B}$ de tous les sous-ensembles qu'on appellera ouverts, en lui imposant trois axiomes naturels :

<div class="theorem">Definition
Une *topologie* sur un ensemble $X$ est une famille $\mathscr{B}$ de parties de $X$ (appelées *ouverts*) vérifiant :

1. L'espace entier et l'ensemble vide sont ouverts : $X\in \mathscr{B}$ et $\emptyset\in\mathscr{B}$.
2. Toute réunion (finie ou infinie) d'éléments de $\mathscr{B}$ appartient encore à $\mathscr{B}$.
3. Toute intersection *finie* d'éléments de $\mathscr{B}$ appartient encore à $\mathscr{B}$.

Un ensemble $X$ muni d'une topologie $\mathscr{B}$ s'appelle un *espace topologique*.
</div>

Pourquoi autoriser des réunions infinies mais seulement des intersections *finies* ? L'axiome 2 reflète le fait qu'un ouvert est réunion des voisinages de tous ses points (une réunion généralement infinie). Quant à l'axiome 3, même sur $\mathbb{R}$, une intersection infinie d'intervalles ouverts peut ne plus être ouverte : $\bigcap_{n=1}^{\infty} (-\frac{1}{n}, 1+\frac{1}{n}) = [0,1]$. On ne va évidemment pas exiger un axiome que notre exemple fondateur ne respecte pas !

Et les **fermés** ? Rien de plus simple : une partie est *fermée* si son complémentaire est ouvert. Par passage au complémentaire, $X$ et $\emptyset$ sont fermés, toute intersection de fermés est fermée, et toute **réunion finie de fermés est fermée**.

**Attention :** « ouvert » et « fermé » ne sont *pas* des contraires ! « Fermé » ne veut pas dire « non ouvert », mais « de complémentaire ouvert ». Un ensemble peut très bien être à la fois ouvert et fermé (comme $X$ et $\emptyset$). La seule véritable **contradiction** est qu'un ensemble soit **à la fois fermé et non fermé** !

## Exemples d'espaces topologiques

Sur $\mathbb{R}$, les réunions quelconques d'intervalles ouverts vérifient l'axiome 3 grâce à la distributivité ensembliste :

<div class="theorem">Lemma
Pour deux familles d'ensembles $\{A_i\}$ et $\{B_j\}$, on a $(\bigcup_i A_i)\cap (\bigcup_j B_j)=\bigcup_{i,j} (A_i\cap B_j)$.
</div>

<div class="proof">Proof: Le membre de droite est clairement inclus dans celui de gauche. Réciproquement, si $x$ appartient au membre de gauche, il existe $i_0$ tel que $x\in A_{i_0}$ et $j_0$ tel que $x\in B_{j_0}$, d'où $x\in A_{i_0}\cap B_{j_0}$, qui est inclus dans le membre de droite. $\blacksquare$
</div>

C'est la **topologie euclidienne**. À titre d'exemples extrêmes sur un ensemble quelconque $X$, $\mathscr{B}=\{X,\emptyset\}$ donne la **topologie grossière**, tandis que prendre *toutes* les parties de $X$ donne la **topologie discrète** (où toute partie est à la fois ouverte et fermée !).

Un exemple plus subtil sur $\mathbb{R}$ est la **topologie cofinie**, dont les ouverts sont $\emptyset$ et les parties de complémentaire fini (qui coïncide sur la droite affine avec la célèbre **topologie de Zariski** en géométrie algébrique). Ses fermés propres sont exactement les ensembles finis : en particulier, aucun sous-ensemble infini propre n'y est fermé !

## L'infinité des nombres premiers

Venons-en à l'infinité des nombres premiers. Tout le monde connaît la preuve d'Euclide ($N = p_1\cdots p_n + 1$), mais en 1955, [Hillel Furstenberg](https://en.wikipedia.org/wiki/Hillel_Furstenberg) (alors encore étudiant de premier cycle !) en a découvert une preuve purement topologique.

Munissons $\mathbb{Z}$ d'une topologie ! Pour tout entier $a \ge 1$ et tout $b \in \mathbb{Z}$, notons
$$S(a,b)=\{ a n+b \mid n\in \mathbb{Z} \}=a\mathbb{Z} +b$$
la progression arithmétique bilatère de raison $a$ passant par $b$ (par exemple $S(1,100)=\mathbb{Z}$ et $S(2,4)$ est l'ensemble des entiers pairs). Définissons $\mathscr{B}$ sur $\mathbb{Z}$ comme l'ensemble vide $\emptyset$ et toutes les réunions quelconques de progressions $S(a,b)$. Vérifions les trois axiomes :

1. **Axiome 1 :** $\emptyset \in \mathscr{B}$ par définition, et $\mathbb{Z}=S(1,0) \in \mathscr{B}$.
2. **Axiome 2 :** Évident par stabilité par réunions quelconques.
3. **Axiome 3 :** Par récurrence et distributivité, tout se ramène à l'intersection de deux progressions :

<div class="theorem">Lemma
$S(a,b)\cap S(c,d)$ est soit $\emptyset$, soit de la forme $S(e,f)$.
</div>

<div class="proof">Proof: Si l'intersection est vide, c'est terminé. Sinon, choisissons $f\in S(a,b)\cap S(c,d)$ et posons $e = \operatorname{ppcm}(a,c)$. Alors $S(a,b)\cap S(c,d)=S(e,f)$ : l'inclusion $\supseteq$ est immédiate, et réciproquement si $x\in S(a,b)\cap S(c,d)$, alors $x-f$ est divisible à la fois par $a$ et par $c$, donc par leur plus petit commun multiple $e$, soit $x\in S(e,f)$. 🎉🎉🎉 $\blacksquare$
</div>

Maintenant que $\mathscr{B}$ est bien une topologie sur $\mathbb{Z}$, faisons deux observations :

1. **Aucun ensemble fini non vide n'est ouvert (autrement dit, le complémentaire d'un ensemble fini non vide n'est jamais fermé) :** tout ouvert non vide contient une progression arithmétique $S(a,b)$, donc est infini !
2. **Chaque progression $S(a,b)$ est à la fois ouverte et fermée :** ouverte par définition, et fermée car en partitionnant $\mathbb{Z}$ modulo $a$, on a $\mathbb{Z}=\bigcup_{i=0}^{a-1} S(a,b+i)$, si bien que le complémentaire de $S(a,b)$ est $\bigcup_{i=1}^{a-1} S(a,b+i)$ — une réunion d'ouverts, donc un ouvert !

Voici le coup de grâce (*Here comes the punchline!*) :
$$
\mathbb{Z}\setminus \{\pm 1\} = \bigcup_{p\text{ premier}} S(p,0)
$$
En effet, tout entier autre que $1$ et $-1$ possède au moins un diviseur premier $p$, donc appartient à $S(p,0)=p\mathbb{Z}$. D'après l'observation 1, le membre de gauche (complémentaire de l'ensemble fini $\{-1,1\}$) **n'est certainement pas fermé**. Or, *s'il n'y avait qu'un nombre fini de nombres premiers*, le membre de droite serait une **réunion finie** de fermés $S(p,0)$ (observation 2), donc **serait fermé** ! Un ensemble ne pouvant être à la fois fermé et non fermé, c'est absurde : il existe donc une infinité de nombres premiers !

## Références

1. [Euclid's theorem](https://en.wikipedia.org/wiki/Euclid%27s_theorem)
2. [Furstenberg's proof of the infinitude of primes](https://en.wikipedia.org/wiki/Furstenberg%27s_proof_of_the_infinitude_of_primes)
