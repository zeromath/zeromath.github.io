---
title: "Why Transparent Functional (3): Théorie des catégories et Monades"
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

Pour quiconque a l'habitude des mathématiques, le système de types de Haskell s'interprète naturellement comme une catégorie **`Hask`** :

- **Objets :** les types de données (`Int`, `String`, `Bool`, …).
- **Morphismes :** les fonctions pures (`f :: Int -> Bool`).
- **Composition :** la composition $f \circ g$ (`f . g`), associative et munie de l'identité `id`.

En mathématiques pures, une fonction réussit toujours. En programmation réelle, un calcul peut **échouer** (fichier introuvable, permission refusée, division par zéro…).

<!-- more -->

# Une Monade abstrait une structure de composition

## Partons de la gestion d'erreurs

En Go, tout le monde connaît la litanie des `if err != nil` :

```go
a, err := Step1()
if err != nil { return nil, err }

b, err := Step2(a)
if err != nil { return nil, err }

c, err := Step3(b)
if err != nil { return nil, err }
```

Cette écriture brise la **composabilité** : au lieu de composer $f: A \to B$ et $g: B \to C$, on se retrouve avec
$$f: A \to B \cup \{\text{Error}\}, \quad g: B \to C \cup \{\text{Error}\}$$
dont les domaines ne se raccordent plus directement par $g \circ f$ !

### `Maybe` : représenter l'échec algébriquement

En Haskell, le type `Maybe` capture la possibilité d'échec :

```haskell
data Maybe a = Just a | Nothing
```

Pour composer `f :: a -> Maybe b` et `g :: b -> Maybe c` :
1. On applique le foncteur `Maybe` à $g$ : $\mathrm{Maybe}(g) : \mathrm{Maybe}(b) \to \mathrm{Maybe}(\mathrm{Maybe}(c))$.
2. On compose : $\mathrm{Maybe}(g) \circ f : a \to \mathrm{Maybe}(\mathrm{Maybe}(c))$.

Il ne manque plus qu'un seul ingrédient pour aplatir `Maybe (Maybe c)` en `Maybe c` : en voyant `Maybe` comme un endofoncteur $M: \text{Hask} \to \text{Hask}$, il nous faut une **transformation naturelle**
$$\mu: M \circ M \Rightarrow M$$
(accompagnée de l'unité $\eta: \mathrm{id} \Rightarrow M$). **C'est très exactement une Monade !**

## Factoriser la plomberie standardisée

Partout en informatique apparaissent des calculs de la forme `a -> m b` — une valeur pure enrichie d'un contexte auxiliaire `m` — dont la règle de propagation est entièrement canonique. Au lieu d'obliger le programmeur à réécrire la même plomberie à chaque ligne, la Monade confie cet aplatissement $\mu$ au compilateur et aux mathématiques.

Voyons comment trois constructions classiques de théorie des catégories donnent trois monades omniprésentes en programmation !

# Trois exemples mathématiques classiques

## 1. Le foncteur $\operatorname{Hom}(R, -)$ : dépendance à un environnement (`Reader`)

Pour un objet fixé $R$, l'endofoncteur $M(A) = \operatorname{Hom}(R, A)$ est muni de la multiplication
$$
\begin{align*}
\mu_A : \operatorname{Hom}(R, \operatorname{Hom}(R, A)) &\longrightarrow \operatorname{Hom}(R, A) \\
f &\longmapsto \big(r \mapsto f(r)(r)\big)
\end{align*}
$$
issue de l'adjonction $\operatorname{Hom}(R,\operatorname{Hom}(R,A)) \cong \operatorname{Hom}(R\times R,A)$ composée avec la diagonale $\Delta: R \to R \times R$.

En programmation, si $R$ représente un **environnement en lecture seule** (configuration, connexion base de données…), $\mu$ transmet automatiquement ce même environnement $r$ à chaque étape d'une chaîne de fonctions : c'est la **Monade `Reader`**.

## 2. Le foncteur $(-) \times W$ : journalisation (`Writer`)

Si $(W, \cdot, e)$ est un **monoïde**, alors $M(A) = A \times W$ devient une Monade via $((a, w_1), w_2) \mapsto (a, w_1 \cdot w_2)$. À chaque composition, les journaux d'exécution (*logs*) se concatènent automatiquement dans le monoïde $W$ : c'est la **Monade `Writer`**.

## 3. Adjonction et transition d'état (`State` et `IO`)

Considérons enfin $M(A) = \operatorname{Hom}(S, A \times S)$. Plutôt que de deviner sa multiplication à la main, utilisons l'adjonction produit-exponentielle $F \dashv G$ entre $F = (-) \times S$ et $G = \operatorname{Hom}(S, -)$, de co-unité l'évaluation $\mathrm{ev}: F G \Rightarrow \mathrm{id}$ ($(g, s) \mapsto g(s)$). La multiplication de la monade $M = G F$ s'obtient immédiatement :
$$G F G F = G(F G)F \xrightarrow{\;G(\mathrm{ev})_F\;} G F$$
Soit explicitement :
$$
\begin{align*}
\mu_A: \operatorname{Hom}(S, \operatorname{Hom}(S, A \times S) \times S) &\longrightarrow \operatorname{Hom}(S, A \times S) \\
f &\longmapsto \big(s \mapsto g(s') \;\text{ où }\; (g, s') = f(s)\big)
\end{align*}
$$
À partir d'un état initial $s \in S$, le premier calcul $f(s)$ renvoie la suite du calcul $g$ ainsi qu'un **nouvel état $s'$**, aussitôt injecté dans $g(s')$ ! C'est la **Monade `State`**, qui modélise l'état mutable uniquement avec des fonctions pures — et lorsque $S = \text{World}$ représente l'univers extérieur tout entier, on retrouve la célèbre **Monade `IO`** de Haskell !

### Conclusion

Les monades ne sont pas un tour de magie obscur pour « forcer l'exécution séquentielle » : elles servent à **restaurer la composabilité des fonctions** en présence d'effets (erreurs, environnement, journaux, état). L'opération $\mu$ (`join`) aplatit les contextes imbriqués pour que nos programmes continuent de se composer comme de purs morphismes mathématiques.

C'est tout le sens du titre **« Why Transparent Functional »** : face aux impuretés inévitables du monde réel, les monades offrent une paroi transparente qui préserve toute la clarté algébrique de la composition fonctionnelle.
