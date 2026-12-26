---
title: "Why Transparent Functional (3): 范畴论与 Monad"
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

对于熟悉数学的人来说，Haskell 的类型系统可以直接映射为一个范畴 **Hask**：

- **对象 (Objects)**：Haskell 中的数据类型（如 `Int`, `String`, `Bool`）。
- **态射 (Morphisms)**：Haskell 中的纯函数（如 `f :: Int -> Bool`）。
- **组合**：函数的复合 $f \circ g$ 满足结合律，且存在单位元（`id`）。

在纯粹的数学世界里，函数是静态的映射。但在现实编程中，我们经常遇到的一件事情是：计算可能会失败。比如你想要读取的文件不存在（或者没有权限访问），你想除以的东西其实是0，你想追求的女生——其实是男生。

<!-- more -->

# Monad 是对结构的抽象
## 从错误处理说起

假设我们有一连串逻辑，每一步都可能报错。在 Go 中， `if err != nil` 魔咒相信大家都很熟悉了。

```go
a, err := Step1()
if err != nil { return nil, err }

b, err := Step2(a)
if err != nil { return nil, err }

c, err := Step3(b)
if err != nil { return nil, err }
```

这种写法虽然直观，但它打破了函数的**组合性**。从数学家 （或者说，范畴论）的角度看，我们原本希望组合：
$$f: A \to B, \quad g: B \to C$$
但实际上我们面对的是：
$$f: A \to B \cup \{\text{Error}\}, \quad g: B \to C \cup \{\text{Error}\}$$
由于 $g$ 的定义域是 $B$ 而非 $B \cup \{\text{Error}\}$，你无法直接通过 $g \circ f$ 得到 $A \to C \cup \{\text{Error}\}$。

### Maybe：错误的代数表示

在 Haskell 中，我们用 `Maybe` 类型来捕捉这种“可能失败”的状态：
```haskell
data Maybe a = Just a | Nothing
```

现在，我们的函数签名变成了：
- `f :: a -> Maybe b`
- `g :: b -> Maybe c`
我们的目标是：如何组合这些箭头呢？
如果你想组合 `f :: a -> Maybe b` 和 `g :: b -> Maybe c`：
1. 首先，对 $g$ 应用函子映射，得到 $\mathrm{Maybe}(g) : \mathrm{Maybe}(b) \to \mathrm{Maybe}(\mathrm{Maybe} (c))$。
2. 通过复合，我们得到 $\mathrm{Maybe}(g) \circ f : a \to \mathrm{Maybe}(\mathrm{Maybe} (c))$。
问题来了，我们得到的是`Maybe (Maybe c)`，但我们想要的是 `Maybe c`

Mathematically, 我们将 `Maybe` 看作一个自函子 $M: \text{Hask} \to \text{Hask}$。那其实我们其实就是需要一个自然变换：
$$\mu: M \circ M \Rightarrow M$$
这，就是 Monad


## Monad 是对某种结构的抽象
对应的编程里，我们发现编程中有一类的结构，他们都长成 `a -> m b` 的样子的同时，我们还希望给他们做复合（想想之前的错误处理），所以，Monad 横空出场。它能够让我们轻松把 `a -> m b` 和 `b -> m c` 组合成 `a -> m c`，从而实现之前我们就想要的函数复合的形式。

很多 Haskell 的教程喜欢把 Functor 叫做盒子/容器，虽然作为 数学人，我不太喜欢这个称呼，但是在帮助理解对代码的抽象上，这个称呼还是有道理的。简单地说，无论“盒子”还是“容器”，都是某种附加的东西。比如刚刚的错误处理，从一个正常值（`a`）出发我们可能得出正常的值也有非正常的值（`m b`），对于附加在上面的非正常值（`Nothing`），其实它的处理是标准化的（看看上面 go 的例子），所以没必要让程序员重复造这个“轮子的模具“——直接让编译器和数学搞定就好了。

下面我们将要看到，这个”附加的东西“，可以是很多很精彩的东西。

# 常见的数学 Monad 实例

## $\operatorname{Hom}(R,-)$ 函子之环境依赖

考虑映射 $\operatorname{Hom}(R, -)$。这是一个自函子 $A \mapsto \operatorname{Hom}(R,A)$. 我们可以很轻松的写出它的 Monad 结构。其中 $\mu$ 定义为：
$$
\begin{align*}
\operatorname{Hom}(R, \operatorname{Hom}(R, A)) &\to \operatorname{Hom}(R, A) \\
f &\mapsto (r \mapsto f(r)(r))
\end{align*}
$$
这个自然变换本质上来自于 adjunction
$$
\operatorname{Hom}(R,\operatorname{Hom}(R,A)) \cong \operatorname{Hom}(R\times R,A)
$$

然后我们再复合对角映射 $\Delta: R \to R \times R$ 。

好，现在盯着这个定义看五分钟，你能想到什么编程场景？

你把 $R$ 解释成 环境（环境变量，或者某些数据库，写死的常量，whatever），那么这个过程其实就是疯狂的把 $R$ 复制一份放到下一个函数的输入里。所以其实这就是包装了这样一个过程：每一次函数符合，编译器都默默的把”环境“（附加的东西）同时输入到下一个函数里，我们就实现了一个 environment dependent 的函数复合。

因为每次都会从环境读取，这个 monad 就叫 Reader Monad

## $-\times W$ 函子之日志记录
假如 $W$ 是一个 Monoid（幺半群），则 $A \mapsto A \times W$ 是 Monad。其 $\mu$ 变换利用了 $W$ 的乘法：$(a, w_1, w_2) \mapsto (a, w_1 \cdot w_2)$。

这里的附加的东西就是一个有乘法的 `W`：每次函数复合，编译器都会默默把一些东西”乘“入这个额外的东西里。这很像什么——日志记录——因为日志其实可以看作是程序操作的并行的一个东西，同时日志记录又是一个 Monoid （比如 `String` 可以拼接起来）。

因为往日志里写东西，所以这个 monad 就叫做 Writer Monad

## Adjoint Functor 复合之状态转换
考虑这样一个函子：$A \mapsto \text{Hom}(S, A \times S)$，它其实也是个 monad，上过小学的我们可以轻易地写出它地”乘法“：
$$
\begin{align*}
\operatorname{Hom}(S,\operatorname{Hom}(S,A\times S)\times S) &\to \operatorname{Hom}(S,A\times S)\\
f &\mapsto ???
\end{align*}
$$
好吧，还是挺麻烦的。

其实与其直接手搓，我们不妨从伴随函子的角度来理解它。考虑函子 $F = (-) \times S$ 和 $G = \operatorname{Hom}(S, -)$。这两个函子构成一对伴随函子 $F \dashv G$。这意味着存在一个伴随单位 (counit) 自然变换 $\mathrm{ev}: FG \Rightarrow \mathrm{id}$。具体来说，对于任意类型 $R$，$\mathrm{ev}(R): F(G(R)) \to R$ 将一个形如 $(f, s)$ 的元素映射到 $f(s)$，这本质上是在 $s$ 处对函数 $f$ 进行求值 (evaluate at $s$)。 Monad 的乘法 $\mu$ 可以通过伴随函子的复合来构造： $$GFGF = G(FG)F \xrightarrow{G(\mathrm{ev})F} GF$$ 这正是我们需要的自然变换： $$ \begin{align*} \mu: \operatorname{Hom}(S, \operatorname{Hom}(S, A \times S) \times S) &\to \operatorname{Hom}(S, A \times S) \\ f &\mapsto (s \mapsto g(s') \text{ where } f(s) = (g, s')) \end{align*} $$ 这里的 $f$ 是一个函数，它接受一个初始状态 $s \in S$，然后返回一个二元组 $(g, s')$。其中 $g$ 是一个“下一步”的函数（它也需要一个状态 $S$ 来产生 $A \times S$），而 $s'$ 则是 $f$ 执行后产生的新状态。$\mu$ 的作用就是把这个嵌套的结构“压平”：对于给定的初始状态 $s$，我们先用 $f$ 得到 $(g, s')$，然后用这个新的状态 $s'$ 去执行 $g$，最终得到一个 $A \times S$ 的结果。

这里的”附加的东西“就是一个隐藏的状态`S`。所以这个 Monad 也叫 State Monad。最好的例子用来理解这个的其实是 `S = World`，也就是真实世界。而这个把 `S` 看作真实世界的 Monad 太特殊了，我们又给起了个新名字，叫做 IO Monad.


### 总结

Monad 不是为了解决“顺序执行”而发明的黑魔法。它是为了**重新获得组合性**。当我们将纯函数放入“带副作用的上下文”（如错误处理、环境读取）时，普通的复合失效了。Monad 提供的 $\mu$ (join) 操作，允许我们把嵌套的上下文“压平”，从而让计算能够像数学函数一样串联起来。

“Why Transparent Functional”这个标题，其实想说的是函数式编程里那种“一览无余”的清晰感。在现实世界里，代码总会遇到各种“不纯”的麻烦，比如错误、状态变化。但 Monad 的出现，就是为了让我们在处理这些复杂情况时，依然能保持函数组合的优雅和可预测性。它就像一道透明的屏障，让“副作用”不再遮蔽代码的本质。

