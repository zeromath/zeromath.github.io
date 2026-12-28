---
title: "Why Transparent Functional (1): Le lambda-calcul"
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

Je me demande ce qui vient en premier à l'esprit lorsqu'on entend parler du langage Haskell. Pour ma part, c'est sa réputation d'être « lié à la théorie des catégories » qui m'a d'abord attiré. Pourtant, même après avoir lu plusieurs ouvrages et écrit un peu de code, le lien précis entre le langage et les mathématiques restait flou : la théorie des catégories servait-elle simplement à donner des noms savants, ou jouait-elle un véritable rôle structurel ? Mon point de vue est sans doute un peu particulier : pour moi, le côté purement mathématique est *trivial*, alors que comprendre **comment ces mathématiques façonnent concrètement Haskell** était le vrai mystère.

Chemin faisant, j'ai croisé toute une galerie de concepts — **Monades**, **combinateur Y**, **$\lambda$-calcul**… Que font-ils au juste et comment s'articulent-ils ? À l'ère de l'IA, j'ai enfin trouvé un interlocuteur infatigable avec qui débattre jusqu'à ce que tout s'éclaire. Ces billets ne sont ni un cours ni un tutoriel officiel, mais plutôt un carnet de notes personnel visant à replacer chaque idée à son juste niveau conceptuel et à en dégager l'intuition.

Voici le premier épisode de la série **WTF (*Why Transparent Functional*)** : commençons par le $\lambda$-calcul.

Code is cheap, let's think.

<!-- more -->

### La terreur des boucles

Dans la plupart des langages impératifs (C++, Java…), on pilote la machine à coups de structures de contrôle : **séquence, branchement, boucle, saut**. Et c'est précisément là que nichent les bugs les plus sournois — qui n'a jamais souffert d'un décalage d'indice `i+1` ou `i-1` ?

Pour ajouter `10` à chaque élément d'un tableau en C++, on écrit :

```c++
std::vector<int> numbers = {10, 20, 30};
for (int i = 0; i < numbers.size(); ++i) {
  numbers[i] += 10;
}
```

Il faut tout dicter pas à pas à la machine : initialiser `i`, l'incrémenter, tester `i < size`… En Haskell, la même intention tient en une ligne :

```haskell
map (+10) [10, 20, 30]
```

Même sans connaître Haskell, le sens saute aux yeux : **« Appliquer (`map`) la fonction `(+10)` à chaque élément de la liste. »** C'est le passage du **« Comment faire » (*How*)** au **« Quoi faire » (*What*)**.

### FP = What, IP = How

Ce changement de paradigme entre programmation impérative (IP) et programmation fonctionnelle (FP) remonte directement aux modèles mathématiques sous-jacents : la **machine de Turing** côté impératif, et le **$\lambda$-calcul** côté fonctionnel.

Malgré son nom intimidant, le $\lambda$-calcul est d'une simplicité désarmante 😂 : *« Tout est fonction, et il n'y a que des fonctions. »*

> [!note] Le logo de Haskell
> Ce n'est évidemment pas un hasard si le logo de Haskell est construit autour de la lettre $\lambda$.

Dans cet univers sans état mutable, toute la syntaxe tient en **trois règles** :
1. **Variables :** $x$ *(Attendez — on ne venait pas de dire qu'il n'y avait pas de variables ?!)*
2. **Abstraction :** $\lambda x.M$ définit la fonction anonyme qui à l'entrée $x$ associe l'expression $M$ (ainsi $\lambda x.x$ est la fonction identité $\mathrm{id}$).
3. **Application :** $(\lambda x.M)N$ applique la fonction $\lambda x.M$ à l'argument $N$ (ainsi $(\lambda x.x)y$ donne $y$).

Ici, une « variable » n'est qu'un paramètre formel permettant de désigner l'argument dans le corps de la fonction — et l'on peut même s'en passer totalement (voir **Annexe 2 : Logique combinatoire**).

> [!note] Anecdote historique
> Pourquoi Alonzo Church a-t-il choisi la lettre grecque $\lambda$ ? Au début du XXe siècle, Whitehead et Russell notaient l'abstraction dans les *Principia Mathematica* avec un accent circonflexe au-dessus de la variable ($\hat{x}$). Pour faciliter le travail des imprimeurs typographes, Church déplaça ce chapeau devant la variable : $\wedge x.B$, qui se transforma naturellement à l'écriture en la minuscule grecque **$\lambda$** !

Les règles de calcul se résument à **deux principes** :

1. **Renommer un paramètre lié ne change pas la fonction ($\alpha$-conversion) :** $\lambda x.x$, $\lambda \text{中}.\text{中}$, $\lambda \text{똠}.\text{똠}$ et $\lambda \text{む}.\text{む}$ désignent tous la même fonction identité.
2. **Appliquer une fonction, c'est substituer ($\beta$-réduction) :** appliquer $\lambda x.M$ à $N$ remplace toutes les occurrences libres de $x$ dans $M$ par $N$.

> [!note]
> « Mais chaque fonction $\lambda$ ne prend qu'un seul argument ! Et les fonctions à plusieurs variables ? » L'astuce est bien connue en Haskell : si l'on fournit un premier argument (`1`) à une fonction binaire (`+`), on obtient une fonction unaire (`(+1)`). Une fonction à $n$ arguments n'est autre qu'une fonction unaire renvoyant une fonction à $n-1$ arguments :
> $$f(x_1,\cdots,x_n)=\lambda x_1.\lambda x_2.\cdots\lambda x_n.f(x_1,\cdots,x_n).$$
> C'est la **curryfication (*currying*)**, en hommage à Haskell Curry !

> [!note]
> Autre détail crucial : dans cette définition, aucune fonction n'a de **nom** !
> Notez-le dans un coin, cela va nous resservir dans un instant.

Le miracle est qu'avec ces seules fonctions anonymes, on peut simuler n'importe quelle machine de Turing, grâce à l'équation : **Machine de Turing = Entiers naturels + Récursion**.

### Construire les entiers : les entiers de Church

Church a remarqué qu'on pouvait définir les entiers naturels *uniquement avec des fonctions* : étant donnés une fonction $f$ et un point de départ $x$, l'entier $n$ est le processus qui **applique $f$ exactement $n$ fois à $x$** :

| **Entier** | **Sémantique** | **Expression Lambda** |
| :--- | :--- | :--- |
| **0** | Appliquer $f$ à $x$ **zéro** fois | $\lambda f. \lambda x. x$ |
| **1** | Appliquer $f$ à $x$ **une** fois | $\lambda f. \lambda x. f x$ |
| **2** | Appliquer $f$ à $x$ **deux** fois | $\lambda f. \lambda x. f (f x)$ |
| **3** | Appliquer $f$ à $x$ **trois** fois | $\lambda f. \lambda x. f (f (f x))$ |
| ... | ... | ... |
| **n** | Appliquer $f$ à $x$ **$n$** fois | $\lambda f. \lambda x. f^n x$ |

Au premier coup d'œil, on se dit : *WTF ?* C'est quoi $f$, c'est quoi $x$ ? L'idée profonde est qu'un entier n'est plus un objet statique, mais **une itération d'ordre $n$**. Par exemple, avec $a = \text{Jean}$ et $g = \lambda y.(\text{le père de } y)$ :
$$
\begin{align*}
0ga&=(\lambda f.\lambda x.x)ga = \text{Jean} \\
1ga&=(\lambda f.\lambda x.fx)ga = \text{le père de Jean} \\
2ga&=(\lambda f.\lambda x.f(fx))ga = \text{le grand-père de Jean}
\end{align*}
$$
Et si l'on applique ces entiers de Church à un symbole `0` et à une fonction successeur `succ` (`succ n = n + 1`) :
$$0\, \mathrm{succ}\, 0 = 0, \qquad 1\, \mathrm{succ}\, 0 = \mathrm{succ}(0), \qquad 2\, \mathrm{succ}\, 0 = \mathrm{succ}(\mathrm{succ}(0))$$

> [!note]
> Ce n'est rien d'autre que la version fonctionnelle des **axiomes de Peano** !

> [!note] Interesting Facts
> Comment s'écrivent l'addition et la multiplication sur les entiers de Church ?
> $$
> \begin{align*}
> \mathrm{PLUS} &= \lambda m. \lambda n. \lambda f. \lambda x. m f (n f x)\\
> \mathrm{MULT} &= \lambda m. \lambda n. \lambda f. m (n f)
> \end{align*}
> $$
> En renommant par $\alpha$-conversion $m=\lambda g.\lambda y.g^my$ et $n=\lambda h.\lambda z.h^nz$, une suite directe de $\beta$-réductions donne :
> $$
> ((\mathrm{PLUS})\, m)\, n = \lambda f. \lambda x. f^m (f^n x) = \lambda f. \lambda x. f^{m+n} x.
> $$
> Je laisse aux lecteurs désœuvrés le plaisir de vérifier que $\mathrm{MULT}$ produit bien $mn$ !

### Ce que je veux retenir ici

Dans le monde impératif d'une machine de Turing, les cases mémoire n'ont aucun lien structurel intrinsèque. Dans le $\lambda$-calcul, les données naissent équipées de leur propre structure d'ordre. Regardez aussi les booléens de Church : `if-then-else` choisit entre deux branches $p$ et $q$, donc `True` est $\lambda p.\lambda q.p$ et `False` est $\lambda p.\lambda q.q$. Par $\alpha$-conversion ($p\mapsto f, q\mapsto x$), `False` devient $\lambda f.\lambda x.x$ — **exactement l'entier de Church $0$ !** Représenter `False` par `0` est inscrit dans l'ordre cosmique !

Si la programmation fonctionnelle produit moins de bugs, c'est qu'elle bride dès la racine les degrés de liberté arbitraires : et comme on le sait bien en maths, lorsqu'une construction est **canonique** (voire l'unique construction bien typée possible), elle est presque automatiquement juste (*what else could you do?*).

### Annexe 1 : Récursion et combinateur Y

En Python, une fonction récursive s'appelle elle-même grâce à son nom :

```python
def fact(n):
  if n == 0: return 1
  return n * fact(n-1)
```

Mais en $\lambda$-calcul, les fonctions sont anonymes ! Pour faire de la récursion sans nom, on cherche un opérateur de point fixe $Y$ vérifiant $YF = F(YF)$ pour toute fonction $F$. En s'inspirant de l'auto-réplicateur $\Omega = (\lambda x. x x)(\lambda x. x x)$, on pose :
$$Y = \lambda f. (\lambda x. f (x x)) (\lambda x. f (x x))$$
Une seule étape de $\beta$-réduction donne aussitôt :
$$Y F = (\lambda x. F (x x)) (\lambda x. F (x x)) \longrightarrow_{\beta} F\big((\lambda x. F (x x)) (\lambda x. F (x x))\big) = F(Y F) !$$

### Annexe 2 : Logique combinatoire (Combinatory Logic)

Haskell Curry a démontré qu'on pouvait même **éliminer complètement les variables** à l'aide de trois (en fait deux !) combinateurs élémentaires :

> [!note]
> En Haskell, écrire des fonctions par pure composition sans mentionner leurs arguments s'appelle le style **point-free** (`add1 = (+1)`). La logique combinatoire en est l'aboutissement ultime !

1. $I x = x$ (**Identité**)
2. $K x y = x$ (**Constante** — garde le premier argument, jette le second)
3. $S f g x = f x (g x)$ (**Substitution** — distribue $x$ aux deux premiers arguments)

À eux seuls, **$S$ et $K$ engendrent tout le $\lambda$-calcul** :
1. $I = S K K$ (car $S K K x = K x (K x) = x$)
2. $\Omega = (S I I)(S I I)$
3. $Y = S (K (S I I)) (S (S (K S) K) (K (S I I)))$

> [!note] À quoi bon ?
> - **Élimination des variables :** Cela prouve que les noms de variables ne sont qu'un confort pour les humains ; calculer, c'est purement **recombiner des structures**.
> - **Compilation :** Les compilateurs fonctionnels utilisent réellement la transformation en *supercombinateurs* pour exécuter du code fonctionnel sans avoir à gérer des environnements lexicaux imbriqués coûteux !
