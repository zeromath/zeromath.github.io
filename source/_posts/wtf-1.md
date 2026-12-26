---
title: "Why Transparent Functional (1): Lambda 演算"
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

不知道大家看到 Haskell 这门语言的时候能想到什么。我最开始的时候，就是被“它和范畴论有关”这一点所吸引。后来虽然也看了很多书也尝试自己写一些代码，但是始终不知道这门语言和数学的具体关系究竟在哪里。总感觉能模模糊糊地看到一些数学的影子，但这背后的范畴论，只是为了起个好听的名字吗？还是有实际的作用呢？每次看别人的解释也是，总觉得有点隔靴搔痒。这也可能是因为我的视角比较特殊：对我来说，数学层面的理解是 trivial 的，但这数学是如何影响 Haskell 本身的，才是我更想要知道的。

同时这一路上也听说了不少东西：单子（Monad）、Y 组合子（Y Combinator）、$\lambda$ 演算（$\lambda$ Calculus）.... 等等等等，他们到底在干啥，他们之间又是什么关系？我一度非常困惑。现在 AI 来了，一下子我有了一个可以讨论的老师。终于是把我之前没搞明白的东西搞明白了，于是就想记录一下这些思考。我也没有什么特别的目标，这也不是一个教程，更像是一个笔记，或者说是一个碎碎念的日记。硬要说的话，希望可以把一些概念归属的层次，以及它们背后的直觉说清楚。

这是我们 WTF 系列的第一期，我们先从 Lambda 演算说起。

Code is cheap, let's think.

<!-- more -->


### 循环的“支配恐惧”

在大多数命令式语言（如 C++、Java）中，我们习惯了通过控制结构来指挥计算机。**顺序、条件、循环、跳转**，这是编程的基石。但最容易出错的往往也是这些，尤其是循环——谁没被下标 `i+1` 或 `i-1` 的边界问题支配过呢？

想象一下，如果你想把一个数组里的每个元素都加 10，在 C++ 中你可能得这么写：

```c++
std::vector<int> numbers = {10, 20, 30};
for (int i = 0; i < numbers.size(); ++i) {
  numbers[i] += 10;
}
```

这段代码写起来相当繁琐。为了实现一个简单的意图，你需要事无巨细地翻译给机器听：初始化变量 `i`、规定每次加 1、设置终止条件 `i < size`…… 这种感觉就像是为了一句简洁的指令，套上了一百层冗长的前缀。

而在 Haskell 里，同样的逻辑只需要一行：

```haskell
map (+10) [10, 20, 30]
```

即便是没学过 Haskell 的人，也能一眼看懂这是在干什么：**“将 `+10` 这个函数，应用（Map）到后面列表的每一个元素上。”** 这就是从“怎么做”（How）到“做什么”（What）的思想转变。

### FP = What, IP = How

从“怎么做”到“做什么”的转变，其实也是从命令式编程（Imperative Programming）到函数式编程（Functional Programming）的范式转换。之所以这两个编程范式有这样的区别，可能要从他们各自背后的原理说起。

命令式编程背后的数学是图灵机。它的定义是如此的直观，以至于我觉得不需要再去解释什么了。实在不明白，你永远可以让 AI 给你 ELI5 一下。

函数式编程背后的数学是 $\lambda$-演算，简单来说呢，它其实很简单（😂）这个名字很唬人，还带着一个希腊字母，但其实用人话讲就是”函数就是一切，一切为了存在（脑补阎锡山口音）“

> [!note] Haskell 的 Logo
> Haskell 这门语言的 logo 就是一个 $\lambda$.

在这个世界里，没有变量，只有函数，和函数的应用。

它的定义就三条
1. 变量 （~~Mute the quantity~~ Variables）: $x$ *（等等，刚刚谁说没有变量的？？？）*
2. 抽象（~~Whip the elephant~~ Abstraction）: $\lambda x.M$ 就是定义函数，输入为 $x$，输出是 $M$（所代表的表达式）。比如 $\lambda x.x$ 就是恒等函数 $\mathrm{id}$.
3. 应用（~~Should be used~~ Application）：$(\lambda x.M)N$ 就是把函数 $\lambda x.M$ 应用在 $N$ 上。比如 $(\lambda x.x)y$ 就是应用恒等函数到 $y$ 这个变量上（自然结果就是 $y$）

这里需要解释一下，这里说的 变量 variable 其实更像 parameter，也就是说，我们为了能够书写函数，所以”被迫“写下了变量 $x$，但其实呢，完全也可以抛开变量，详见 附录2 Combinatory Logic



> [!note] 历史小知识
> 关于阿隆佐·丘奇（Alonzo Church）为什么选择希腊字母 $\lambda$。在 20 世纪初，逻辑学家怀特海和罗素在《数学原理》（_Principia Mathematica_）中使用了一个符号来表示“函数抽象”：他们在变量上面加一个“帽子”，比如用 $\hat{x}$ 来表示一个以 $x$ 为参数的函数。当丘奇开始撰写关于 Lambda 演算的论文时，他也想区分“变量本身”和“绑定变量的函数”。最初，他模仿罗素，准备在变量前加上这个帽子：$\hat{x} . B$。但是，在当时的排版和印刷条件下，把帽子精准地盖在 $x$ 头上非常困难且容易出错。为了方便排版工操作，丘奇决定把这个帽子移到变量的左边，变成了这样：$\wedge x . B$。这个大写的 $\wedge$（Lambda 的大写形式 $\Lambda$ 的变体，或者是逻辑与符号）在手写或快速排版过程中，被很自然地写成了小写的希腊字母 **$\lambda$**。



它的运算法则更简单，就两条

1. （改个名字不能叫偷）在函数里面，变量的名字只要保持一致，是哪个符号不重要。比如刚刚说的恒等函数 $\lambda x.x$ ， $\lambda 中.中$ ， $\lambda 똠.똠$ 和 $\lambda む.む$ 都是同一个函数。我们给这条规则起个高大上的名字，叫做 $\alpha$-等价（Alpha Conversion）。
2. （函数应用就是改名字）当我们应用函数 $\lambda x.M$ 到比如 $N$ 上的时候，就是把 $M$ 表达式里的所有 $x$ 都替换成 $N$ 。我们也给这个规则起个 高大上的名字，叫 $\beta$-归约（Beta Reduction）。

> [!note]
> 聪明的读者已经注意到了，这个定义好像不包括多元函数呀，每个 $\lambda$ 函数只能有一个参数？是也不是。熟悉 Haskell 的同学就会对 Haskell 比较熟悉。这里其实用了一个很有意思的技巧：一个二元函数（比如加法），假如你给了它一个参数（比如1），那其实就变成了一个一元函数（比如 $+1$）。所以 $n$元函数在 $\lambda$演算里，就是一个返回 $n-1$元函数的函数。也就是 $f(x_1,\cdots,x_n)=\lambda x_1.\lambda x_2.\cdots\lambda x_n.f(x_1,\cdots,x_n)$.
> 也不知道为什么就是这么巧，Haskell 里面就是这么看待函数的。具体来说，Haskell 允许 部分应用（Partial Application），而部分应用之后就是一个新的函数。这个叫做 柯里化（currying）。为了纪念 Haskell Curry。

>[!note]
>更聪明的读者也注意到了，这个定义里，函数没名字啊？
>是的，请拿小本本记下来，待会儿要考


神奇的事情在于，只需要有了函数和刚刚说到的两条法则，你就可以做到一切图灵机能做到的事情。而这件事情来源于如下的公式： 图灵机 = 自然数 + 递归。直观地理解一下：图灵机的所有状态包括操作，都可以被编码成自然数。而能够表示出自然数并且能够在上面做运算，我们就能模拟出图灵机的操作。但是这样的模拟（想象定义一个 $\lambda$ 函数）只能够做有限步（你要怎么在 $\lambda$ 函数里做无限步操作呢？）。而递归给了我们无限步操作的可能性。所以就能模拟出图灵机的所有操作了。

### 搞定自然数 Church Numbers
丘奇就发现，我们能用 $\lambda$-演算，也就是用函数，定义出自然数。为此，我们只需要一个函数 $f$，一个初始值 $x$。那自然数 $n$ 就可以很自然地定义为 $f$ 作用在 $x$ 上 $n$  次

| **自然数** | **含义 (语义)**            | **Lambda 表达式**                      |
| ------- | ---------------------- | ----------------------------------- |
| **0**   | 函数 $f$ 作用于 $x$ **零**次  | $\lambda f. \lambda x. x$           |
| **1**   | 函数 $f$ 作用于 $x$ **一**次  | $\lambda f. \lambda x. f x$         |
| **2**   | 函数 $f$ 作用于 $x$ **二**次  | $\lambda f. \lambda x. f (f x)$     |
| **3**   | 函数 $f$ 作用于 $x$ **三**次  | $\lambda f. \lambda x. f (f (f x))$ |
| ...     | ...                    | ...                                 |
| **n**   | 函数 $f$ 作用于 $x$ **n** 次 | $\lambda f. \lambda x. f^n x$       |

初看的时候，我脑子里就是：WTF? 这里面 $f$ 是啥？$x$ 又是啥？怎么就作用好几遍了？合法吗？合理吗？

其实这个表示背后的思想是，自然数不再是一个个实体，而是一个个过程（i.e., $n$ 就是应用 $n$ 次 这个动作）。我们用例子来说明一下

比如说，我们把上面的函数应用到
- $a=$张三
- $g=\lambda y.(y\text{的父亲})$
那么我们有
$$
\begin{align*}
0ga&=(\lambda f.\lambda x.x)ga \\
&=(\lambda x.x)a \qquad \beta-\text{reduction for }f \\
& = a =\text{张三} \qquad \beta-\text{reduction for }x\\
1ga&=(\lambda f.\lambda x.fx)ga \\
&=(\lambda x.gx)a \qquad \beta-\text{reduction for }f\\
&=(\lambda x.x\text{的父亲})a \qquad \beta-\text{reduction for }y \text{ in }g\\
&=\text{张三的父亲} \qquad \beta-\text{reduction for }x\\
2ga&=(\lambda f.\lambda x.f(fx))ga=(\lambda x.x\text{的父亲的父亲})a=\text{张三的父亲的父亲} \quad \text{a.k.a 张三爷爷}
\end{align*}
$$
于是我们有了一个从 自然数 到 张三极其祖宗 之间的对应。

同样的，假如我们应用到
- $a=$愚公
- $g=\lambda y.(y\text{的后代})$
那我们就有了 自然数 到 愚公搬山小队 之间的对应

假设在某个地方，我们真的有一套自然数 0, 1, 2, ... 而在自然数上定义一个后继函数 `succ`，也就是 `succ n = n + 1`，那么我们应用刚刚的计算到
- $a=0$
- $g=\mathrm{succ}$
就能得到
$$
\begin{align*}
0ga&=(\lambda f.\lambda x.x)ga=a=0 \\
1ga&=(\lambda f.\lambda x.fx)ga= \mathrm{succ}(0) \\
2ga&=(\lambda f.\lambda x.f(fx))ga= \mathrm{succ}(\mathrm{succ}(0))
\end{align*}
$$
也就是我们熟悉的自然数

> [!note]
> 上过小学的朋友们都知道，这就是 皮亚诺公理 （Peano Axioms）定义的自然数的函数版本


也就是说，Church 提取了 自然数 的”从一个开始，一个接一个地往后”这样的有序结构，用函数“模拟”了这个特征，从而定义了丘奇自然数（Church Number）。本质上来说，丘奇数证明了，我们不需要任何“实体”来代表数字。只要我们能模拟出“起点”和“有序的演进规则”，整个算术体系就能自发生产出来。

> [!note] Interesting Facts
> 加法和乘法如何实现呢？
> $$
> \begin{align*}
> \mathrm{PLUS} &= \lambda m. \lambda n. \lambda f. \lambda x. m f (n f x)\\
> \mathrm{MULT} &= \lambda m. \lambda n. \lambda f. m (n f)
> \end{align*}
> $$
> 我们来验证一下，刚刚我们写下了 $m=\lambda f.\lambda x.f^mx$ 和 $n=\lambda f.\lambda x.f^nx$。为了不要满屏幕的 $f$ 和 $x$，根据 $\alpha$-conversion，我们先写成 $m=\lambda g.\lambda y.g^my$ 和 $n=\lambda h.\lambda z.h^nz$，然后我们带入计算
> $$
> \begin{align*}
> &((\mathrm{PLUS})(\lambda g.\lambda y.g^my))(\lambda h.\lambda z.h^nz) \\
> &=\left(\left( \lambda m. \lambda n. \lambda f. \lambda x. m f (n f x)\right) (\lambda g.\lambda y.g^my)\right)(\lambda h.\lambda z.h^nz) \\
> &=\left( \lambda n. \lambda f. \lambda x. ( \lambda g.\lambda y.g^my ) f (n f x)\right) (\lambda h.\lambda z.h^nz) \qquad \beta-\text{reduction for }m\\
> &= \lambda f. \lambda x. ( \lambda g.\lambda y.g^my ) f ((  \lambda h.\lambda z.h^nz ) f x)  \qquad \beta-\text{reduction for }n\\
> &= \lambda f. \lambda x. ( \lambda y.f^my )  ((  \lambda h.\lambda z.h^nz ) f x)  \qquad \beta-\text{reduction for }g\\
> &= \lambda f. \lambda x. ( \lambda y.f^my )  ((  \lambda z.f^nz )  x)  \qquad \beta-\text{reduction for }h\\
> &= \lambda f. \lambda x. ( \lambda y.f^my )  (  f^nx )  \qquad \beta-\text{reduction for }z\\
> &= \lambda f. \lambda x.   f^m   (  f^nx )  \qquad \beta-\text{reduction for }y\\
> &= \lambda f. \lambda x.   f^{m+n}   x  
> \end{align*}
> $$
> 这就是 $m+n$ 的定义。同样地，很无聊的读者可以验证 $\mathrm{MULT}$ 可以产生 $mn$.

### 我想说的是。。。

从这里我们就能看出 FP 和 IP 的一个重要区别了：在 IP，或者说，图灵机的世界里，变量之间是没有关系的，或者说只有纯粹的集合关系。但是 FP，或者说，$\lambda$ 演算的世界里，数据（自然数）从出现的那一刻起，就已经自带序关系了。这里还有一个更有意思的巧合：丘奇同时还定义了 `True/False`。定义动机也很简单，在命令式语言里，这两个值一般都是用来做分支选择的，也就是 `if-else-then`。如果把 `else` 和 `then` 后面的计算分别看作两个函数（分别记作 $p,q$），那么 `True` 就是这么一个计算 “你告诉我后续两条路分别是 $p$ 和 $q$，我告诉你应该走 $p$ 而不是 $q$。” 也就是一个 接受 $p,q$ 两个参数并且返回 $p$ 的函数。用 Lambda 符号记下来就是 $\lambda p.\lambda q.p$。同样的 `False` 就是 $\lambda p.\lambda q.q$。神奇的事情来了，根据“改名不算偷”原则（$\alpha$ 等价），我们做如下变换 $p\mapsto f, q\mapsto x$。这个 `False` 其实等价于 $\lambda f.\lambda x.x$。 大家往上翻一翻看 Church number $0$ 的定义，是不是一模一样？所以用 $0$ 来代表 `False` 是天经地义的，老祖宗之法呀。

其实说到这里，我这次想说的也差不多了。我想表达的印象就是：脱胎于 $\lambda$ 演算的函数式编程，天然就认为数据（比如自然数）有内在的联系。所以为什么说 函数式编程 bug 少，因为它从基因里就限制了你的自由度（比如 $1$ 只能是 $0$ 的后继，而不能是张三的父亲）。学过小学数学的我们都知道，当你做的事情是 canonical 的时候（甚至是唯一合法的做法的时候），你知道都不需要验证，这个做法自动就是对的 （I mean, what else can you do?）


又有聪明的读者注意到了，不对啊，递归还没讲呢？

这一部分反倒和我上面想说的直觉关系小很多，但是也很有意思，所以我就附在最后，for completeness。
### 附录1： 递归 和 Y组合子
你可能没接触过函数式编程也听说过 Y 组合子 (Y Combinator)（当然我说的不是那个孵化公司）。其实这个 Y 组合子，就是用来解决如何给匿名函数写递归用的。我们先从可以命名函数的例子出发

如果你在 Python 里写递归，你会这么写：

```python
def fact(n):
  if n == 0: return 1
  return n * fact(n-1)  # 这里通过名字 "fact" 找到了自己
```

但在 Lambda 演算里，所有函数都是匿名函数。**一个没有名字的函数，怎么在自己的身体里调用自己？** 仔细想想，我们希望找到这样一种计算（也就是一个函数）$Y$ 使得我们把一个函数 $F$ 喂给它的时候，它能够执行 $F$，也就是 $F(...)$，且还能产生出自己（也就是 $YF$）。这样在执行的时候又可以产生新的 $F(...)$ ，就可以无穷嵌套下去了。用公式总结一下， 我们希望有 $YF=F(YF)$.

为此，我们需要一种结构，能够让一个函数在运行的时候，自动产生一个自己的副本。这就是 $\Omega$ 组合子 $(\lambda x. x x) (\lambda x. x x)$。当你运行它时，左边的 $x$ 被替换成右边的 $(\lambda x. x x)$，结果又变回了 $(\lambda x. x x) (\lambda x. x x)$。它会不断复制自己。到这里，相信经历过小学数学历练的我们都能很快地写出这个构造了 $Y = \lambda f. (\lambda x. f (x x)) (\lambda x. f (x x))$。

它是怎么运作的？当我们把 $F$ 传给 $Y$ 时：
1. $Y F = (\lambda x. F (x x)) (\lambda x. F (x x))$
2. 进行一步化简（把右边的括号填入左边的 $x$）：
3. 结果变成：$F ( (\lambda x. F (x x)) (\lambda x. F (x x)) )$
4. 注意看！这个括号叫小帅。。（大雾）这个括号里那一坨东西，不正是我们刚刚开始运行的 $Y F$ 吗？
5. 所以：$Y F = F (Y F)$，which is what we want.

### 附录2：组合子逻辑 Combinatory Logic
还记得我们之前说到，为什么要有变量 $x$，明明说好的都是函数的世界呢？说好的没有变量呢？Haskell Curry 发现，真的可以没有变量。但是代价是我们必须要命名函数，好消息是，这样的命名函数，我们只需要三个：
> [!note]
> 熟悉 Haskell 的朋友们可能都熟悉 Haskell。Haskell 里有一套很帅但是很反人类的写法，叫做 point-free。其实就是尽量不写变量。比如 `add1 x = x + 1` 就可以直接写成 `add1 = (+1)`.

我们预先定义好如下三个函数 
1. $Ix=\lambda x.x$ (Identity)
2. $Kxy=\lambda x.\lambda y.x$ (Constant)
3. $Sfgx=\lambda f.\lambda g.\lambda x.fx(gx)$ (Substitution)

注意，这里我们用了变量是为了表述方便。对于极度”变量洁癖“的人来说，也可以这么定义
1.  $I$ (Identity)：接受一个参数，原样返回（恒等函数）。
2. $K$ (Constant)：接受两个参数，丢弃第二个，保留第一个。
3. $S$ (Substitution)：（分配与结合）接受三个参数，它把第三个参数送给前两个，再让它们结合。

Haskell Curry 发现（或者说，证明了）只用 $S$ 和 $K$ 这两个组合子，就能表达出所有的 Lambda 演算的所有功能。
> [!note]
> 而 $\lambda$ 演算显然可以表达出这三个函数，Left as an exercise to bored-enough readers

### 附录2的附录：
1. 如何用 $S$ 和 $K$ 表达 $I$？这是一个经典的入门练习。答案是 $I = SKK$。
2. 如何表达 $\Omega$（无限循环）？$\Omega = DD = (S I I)(S I I)$。
3. 如何表达 $Y$ 组合子？$Y = S (K (S I I)) (S (S (K S) K) (K (S I I)))$

> [!note] 为什么我们要折腾这个？
> 你可能会觉得 $S(K(SII))...$ 这种东西根本不是给人看的。确实如此，但它的意义在于：
> - **去变量化**：它证明了“变量名”只是为了让人类好理解。计算的本质是**结构的重组**。
> - **编译器优化**：在函数式语言（如 Haskell）的底层实现中，编译器有时会把你的代码转换成类似组合子的“超组合子”（Supercombinators），因为这样处理起来不需要维护复杂的变量作用域（Scope），速度极快。
>
> 这一串串 $S$ 和 $K$，其实就是函数式编程最底层的“逻辑乐高”。

