---
title: "Why Transparent Functional (2): Système de types et isomorphisme de Curry–Howard"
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

Bienvenue dans le deuxième épisode de **WTF (*Why Transparent Functional*)**, consacré à Haskell et plus particulièrement à son **système de types**.

Après avoir exploré l'équivalence entre $\lambda$-calcul et machines de Turing, abordons aujourd'hui l'une des idées les plus fascinantes de toute l'informatique théorique : l'**isomorphisme de Curry–Howard**.

<!-- more -->

### L'isomorphisme de Curry–Howard

Cet isomorphisme tient en une phrase : **la logique des programmes et les démonstrations mathématiques sont une seule et même chose — un *programme* est une *preuve*, et son *type* est la *proposition logique* qu'il démontre.**

Traduisons les connecteurs logiques en types Haskell :
- Le **ET logique** ($\land$) correspond au **type produit / couple** :
  ```haskell
  data And a b = And a b -- ou simplement (a, b)
  ```
- Le **OU logique** ($\lor$) correspond au **type somme / union disjointe** :
  ```haskell
  data Or a b = Left a | Right b -- Either a b en Haskell
  ```
- L'**implication** ($A \to B$) correspond au **type fonction** `a -> b` : prouver $A \to B$, c'est construire une fonction totale transformant toute preuve de `a` en une preuve de `b`.

Par exemple, la tautologie $P \land Q \to P$ correspond à la projection sur la première coordonnée :

```haskell
projection :: (a, b) -> a
projection (x, y) = x
```

À l'inverse, $P \lor Q \to P$ est fausse en général — et de fait, il est impossible d'écrire une fonction totale de type `Either a b -> a` :

```haskell
wtf :: Either a b -> a
wtf (Left x)  = x
wtf (Right y) = ??? -- Impossible de fabriquer un 'a' à partir d'un 'b' arbitraire !
```

### Prouver $a + b = b + a$ à la compilation !

Sur Codewars, le kata [A+B=B+A? Prove it!](https://www.codewars.com/kata/59db393bc1596bd2b700007f) propose de démontrer la commutativité de l'addition de Peano uniquement via le vérificateur de types de Haskell !

À l'aide des GADTs, relevons les entiers naturels au niveau des types afin que `0`, `1`, `2` habitent des types distincts `Natural Z`, `Natural (S Z)`, `Natural (S (S Z))` :

```haskell
data Z
data S n

data Natural :: * -> * where
    NumZ :: Natural Z
    NumS :: Natural n -> Natural (S n)
```

Définissons ensuite l'addition au niveau des types à l'aide d'une *Type Family* calquée sur les axiomes de Peano :

```haskell
type family (:+:) (n :: *) (m :: *) :: *
type instance Z :+: m = m
type instance S n :+: m = S (n :+: m)
```

Et le témoin d'égalité propositionnelle entre deux types :

```haskell
data Equal :: * -> * -> * where
    EqlZ :: Equal Z Z
    EqlS :: Equal n m -> Equal (S n) (S m)
```

Il ne reste plus qu'à écrire le **programme (= la démonstration par récurrence !)** :

```haskell
-- | Réflexivité : n = n
reflexive :: Natural n -> Equal n n
reflexive NumZ = EqlZ
reflexive (NumS n) = EqlS . reflexive $ n

-- | Symétrie : a = b => b = a
symmetric :: Equal a b -> Equal b a
symmetric EqlZ = EqlZ
symmetric (EqlS x) = EqlS . symmetric $ x

-- | Transitivité : a = b et b = c => a = c
transitive :: Equal a b -> Equal b c -> Equal a c
transitive EqlZ EqlZ = EqlZ
transitive (EqlS x) (EqlS y) = EqlS $ transitive x y

-- | Lemme : a + (1 + b) = 1 + (a + b)
plusLemma :: Natural a -> Natural b -> Equal (a :+: S b) (S (a :+: b))
plusLemma NumZ b = EqlS . reflexive $ b
plusLemma (NumS a) b = EqlS $ plusLemma a b

-- | Théorème : a + b = b + a
plusCommutes :: Natural a -> Natural b -> Equal (a :+: b) (b :+: a)
plusCommutes NumZ NumZ = EqlZ
plusCommutes NumZ (NumS b) = EqlS $ plusCommutes NumZ b
plusCommutes a NumZ = symmetric $ plusCommutes NumZ a
plusCommutes a (NumS b) = transitive (plusLemma a b) (EqlS $ plusCommutes a b)
```

Dès que ce fichier compile (sans boucle infinie ni `undefined`), **l'isomorphisme de Curry–Howard garantit que nous avons démontré $a + b = b + a$ !**

## La Sainte Trinité (Curry–Howard–Lambek)

La théorie des catégories vient compléter ce duo en une magnifique **trinité** :

| **Logique** | **Programmation / Théorie des types** | **Théorie des catégories** |
| :--- | :--- | :--- |
| **Proposition** | **Type** | **Objet** |
| **Preuve** | **Programme / Terme** | **Morphisme** |
| Implication ($A \Rightarrow B$) | Type fonction (`A -> B`) | Objet exponentiel ($B^A$) |
| Conjonction ($A \wedge B$) | Type produit (`(A, B)`) | Produit ($A \times B$) |
| Disjonction ($A \vee B$) | Type somme (`Either A B`) | Coproduit ($A + B$) |
| Vrai ($\top$) | Type unité (`()`) | Objet final ($1$) |
| Faux ($\bot$) | Type vide (`Void`) | Objet initial ($0$) |

On comprend alors immédiatement pourquoi Haskell exige des **fonctions pures** : pour que les programmes soient de véritables morphismes catégoriques dont la composition est associative !

## Calculer algébriquement un algorithme : l'algorithme de Kadane

Grâce à la pureté, on peut manipuler les programmes par égalités algébriques — par exemple `map f . map g = map (f . g)`. Partons de la spécification naïve en $O(n^3)$ de la somme maximale d'une sous-liste contiguë :

```haskell
maxSubsequenceSum = maximum . map sum . segs
  where segs = concat . map tails . inits
```

Par simples réécritures algébriques :

```haskell
maxSubsequenceSum = maximum . map sum . concat . map tails . inits
-- On fait passer map sum à travers concat :
                  = maximum . concat . map (map sum) . map tails . inits
-- maximum . concat = maximum . map maximum :
                  = maximum . map maximum . map (map sum) . map tails . inits
-- Fusion des map :
                  = maximum . map (maximum . map sum . tails) . inits
```

Or `maximum . map sum . tails` (la meilleure somme suffixe) s'écrit comme un pliage à gauche `foldl f 0` (avec `f acc x = max 0 (acc + x)` en autorisant la sous-liste vide), et l'identité classique **`map (foldl f e) . inits = scanl f e`** conclut en une ligne :

```haskell
maxSubsequenceSum = maximum . scanl f 0 -- L'algorithme de Kadane en O(n) !
```

> [!note]
> Ce cadre de dérivation formelle s'appelle le **formalisme de Bird–Meertens (BMF)** : transformer une spécification limpide en un algorithme optimal en $O(n)$ par pur calcul algébrique sur les fonctions !

## Conclusion

Découvrir qu'« écrire un programme, c'est écrire une démonstration », puis qu'« optimiser un algorithme se ramène à un calcul algébrique », m'a grillé les neurones deux fois de suite. La programmation fonctionnelle révèle toute la puissance de l'abstraction mathématique !
