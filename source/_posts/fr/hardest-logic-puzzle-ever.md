---
title: "[4068] Autour de l'énigme logique la plus difficile du monde"
date: 2019-03-04 16:11:39
updated: 2019-08-02 16:29:15
categories: Math
tags:
  - Math
  - Logic
mathjax: true
---

Précisons d'emblée qu'il ne s'agit pas d'un titre racoleur : « l'énigme logique la plus difficile du monde » (*The Hardest Logic Puzzle Ever*) est littéralement le titre de la page [Wikipédia](https://en.wikipedia.org/wiki/The_Hardest_Logic_Puzzle_Ever) ! Tout a commencé un soir où quelques doctorants épuisés planchaient ensemble sur leurs devoirs, quand [SFLiana](https://www.zhihu.com/people/SFLiana/activities) a soudain dégainé ce problème — instantanément, les yeux de tout le monde se sont illuminés et les devoirs ont volé par la fenêtre… L'essentiel de la résolution est dû à [Y. Huang](https://www.zhihu.com/people/y-huang-97/activities) et [SFLiana](https://www.zhihu.com/people/SFLiana/activities) ; je me suis surtout contenté de comprendre leur approche, mais elle est si élégante qu'il fallait que je la consigne ici.

<!-- more -->

## L'énigme

Trois dieux vous font face : **Vrai** (*True*), **Faux** (*False*) et **Aléatoire** (*Random*).

- **Vrai** dit toujours la vérité.
- **Faux** ment toujours.
- **Aléatoire** lance une pièce après avoir entendu chaque question pour décider s'il dira la vérité ou mentira à ce tour.

Vous ignorez qui est qui. Vous disposez de **trois questions** : à chaque fois, vous énoncez une proposition et demandez à l'un des dieux de juger si elle est vraie ou fausse (`T`/`F`). Les dieux comprennent parfaitement votre langue, mais répondent dans leur langue divine par **`X`** ou **`Y`** — l'un signifie `T` et l'autre `F`, sans que vous sachiez lequel est lequel !

**Question : Pouvez-vous identifier avec certitude chacun des trois dieux en seulement trois questions ?**

## La solution

La réponse est : **Oui.**

Tout repose sur un lemme remarquable :

<div class="theorem">Theorem
Pour toute proposition $Q$, il existe une proposition transformée $\mathrm{P}(Q)$ telle que la réponse de Vrai ou de Faux (ou d'Aléatoire une fois sa pièce lancée !) à $\mathrm{P}(Q)$, traduite via un dictionnaire fixe choisi par nous, donne toujours la vraie valeur de vérité de $Q$.
</div>

Nous avons reconstruit $\mathrm{P}(Q)$ par inversion algébrique ! [Y. Huang](https://www.zhihu.com/people/y-huang-97/activities) avait entendu parler de l'existence d'un tel énoncé, et « nous » l'avons retrouvé (c'est-à-dire lui tout seul 😂). Regardons la chaîne de fonctions :
$$Q\longrightarrow \mathrm{P}(Q)\overset{\text{God}}{\longrightarrow} \{\text{X,Y}\}\overset{\mathrm{I}}{\longrightarrow} \{\text{T,F}\}$$
où `God` associe à une valeur de vérité la réponse divine dans $\{\text{X,Y}\}$, et $\mathrm{I}$ est *notre* interprétation choisie. Nous voulons que la composée
$$\{\text{T,F}\}\overset{\mathrm{P}}{\longrightarrow} \{\text{T,F}\}\overset{\text{God}}{\longrightarrow} \{\text{X,Y}\}\overset{\mathrm{I}}{\longrightarrow} \{\text{T,F}\}$$
soit l'identité $\mathrm{id}$, soit $\mathrm{I}\circ \text{God}\circ \mathrm{P} =\mathrm{id}$. La seule chose que nous sachions sur `God` est que c'est une **bijection** : formellement, $\mathrm{P}=\text{God}^{-1}\circ \mathrm{I}^{-1}$.

Deux observations suffisent à rendre cette formule explicite :

1. $\mathrm{I}$ est **notre propre convention**, fixons-la donc librement : $\mathrm{I}(\text{X})=\text{F}$ et $\mathrm{I}(\text{Y})=\text{T}$ (quand un dieu répond `Y`, on traduit par `T` ; quand il répond `X`, on traduit par `F`).
2. Entre ensembles à deux éléments, si une composée de bijections envoie `T` sur `T`, elle envoie automatiquement `F` sur `F` !

Il suffit donc d'avoir $\text{God}(\mathrm{P}(\text{T}))=\mathrm{I}^{-1}(\text{T})=\text{Y}$. Ouvrez grand les yeux :

Dire que $\mathrm{P}(\text{T})$ est vraie ($\mathrm{P}(\text{T})=\text{T}$) équivaut, par bijectivité de $\text{God}$, à :
$$\mathrm{P}(\text{T})\iff \mathrm{P}(\text{T})=\text{T} \iff \text{God}(\mathrm{P}(\text{T}))=\text{God}(\text{T}) \iff \text{God}(\text{T})=\text{Y}$$
Eurêka ! $\mathrm{P}(\text{T})$ affirme tout simplement $\text{God}(\text{T})=\text{Y}$, c'est-à-dire : **« Votre réponse à une affirmation vraie serait `Y`. »**

Vérifions-le en supposant par exemple que dans la langue divine, `X` veuille dire `T` et `Y` veuille dire `F` :

- **Face au dieu Vrai :** Sa réponse à la vérité est `X`, donc notre affirmation (« vous diriez `Y` ») est *fausse*. Honnête, il répond « faux » en divin, soit `Y` — que notre dictionnaire $\mathrm{I}(\text{Y})=\text{T}$ traduit par `T` !
- **Face au dieu Faux :** Mentant devant la vérité, il dirait bel et bien `Y` ! Notre affirmation est donc *vraie*, et comme il ment, il répond « faux » en divin, soit encore `Y` — traduit par `T` !

En remplaçant `T` par n'importe quelle proposition $Q$, l'énoncé enveloppé $\mathrm{P}(Q)$ devient : **« Votre réponse à la proposition "$Q$" serait `Y` »**. Le mensonge éventuel et l'inconnue `X`/`Y` s'annulent mutuellement !

<div class="theorem">Remark
Non seulement $\mathrm{P}(Q)$ neutralise le mensonge, mais il s'affranchit complètement du sens de `X` et `Y` — même si chaque dieu utilisait son propre code `X`/`Y` différent de celui de ses voisins, le même décodeur $\mathrm{I}$ extrairait toujours la vérité exacte sur $Q$ !
</div>

## La version généralisée (Aléatoire pur)

Dans la version ci-dessus, Aléatoire choisissait à pile ou face d'imiter Vrai ou Faux *avant* d'évaluer la question — si bien que notre double négation $\mathrm{P}(Q)$ neutralisait même sa pièce ! Vexé, Aléatoire décide désormais de **tirer directement sa réponse `X` ou `Y` à pile ou face, sans aucun rapport avec votre question** (zéro bit d'information !). Peut-on encore identifier les trois dieux en trois questions ?

## Stratégie gagnante

Impossible d'extraire quoi que ce soit d'Aléatoire : il faut donc d'abord **trouver à coup sûr un dieu qui n'est PAS Aléatoire**, puis lui poser les deux questions restantes (toutes nos questions ci-dessous sont enveloppées par $\mathrm{P}(\cdot)$).

Nommons les dieux A, B et C, et demandons à **A** : **« B est-il le dieu Aléatoire ? »**

- Si la réponse décodée est **`T`** : soit A est Aléatoire, soit A est Vrai/Faux et B est effectivement Aléatoire. **Dans les deux cas, C n'est certainement PAS Aléatoire !**
- Si la réponse décodée est **`F`** : soit A est Aléatoire (donc B ne l'est pas !), soit A est Vrai/Faux et B n'est pas Aléatoire. **Dans les deux cas, B n'est certainement PAS Aléatoire !**

Quoi qu'il arrive à la question 1, nous tenons **un dieu garanti non-Aléatoire** (B ou C) ! Il ne reste plus qu'à lui poser nos deux dernières questions enveloppées :

1. « Qui est Aléatoire ? » (par ex. « A est-il Aléatoire ? »)
2. « Qui êtes-vous ? » (« Êtes-vous le dieu Vrai ? »)

Et l'identité des trois dieux est entièrement résolue !

## Une variante encore plus cruelle

Notre solution utilise deux libertés : ne pas interroger un seul dieu, et pouvoir poser **deux questions au même dieu** (celui identifié comme non-Aléatoire).

Et si l'on exigeait d'**interroger chacun des trois dieux exactement une fois** ? Intuitivement, c'est **impossible** : la première question ne fournit que « $0{,}5$ dieu » d'information (exclure Aléatoire pour l'un des voisins). Si par malchance vos deux premières questions tombent sur Vrai puis Faux, vous saurez après deux questions que le troisième dieu C est Aléatoire et que `{A, B} = {Vrai, Faux}`, mais votre troisième et dernière question devra obligatoirement s'adresser à C (Aléatoire !), dont le pile ou face ne vous donnera aucune information pour départager A et B.

## Références

1. [The Hardest Logic Puzzle Ever](https://en.wikipedia.org/wiki/The_Hardest_Logic_Puzzle_Ever)
