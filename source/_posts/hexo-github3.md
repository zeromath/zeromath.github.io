---
title: "[Hexo] 在 GitHub 上搭建博客 (3)"
date: 2017-03-21 16:53:32
updated: 2024-11-17 13:30:49
categories: Hexo
tags:
  - GitHub
  - Hexo
---

我们的博客已经基本成型了，这里主要是一些细节性的工作。包括

- 添加 Gitalk 评论支持
- 添加 Google 统计
- 添加搜索服务
- 添加数学公式支持
- 使用 Tags 和 Categories

<!-- more -->

注意到下文中我们会频繁修改两个配置文件，一个是<span style="background-color:red;color:white">站点配置文件</span> ，其路径为

```plaintext
<your_site>/_config.yml
```

另一个是<span style="background-color:blue;color:white">主题配置文件</span>，其路径为

```plaintext
<your_site>/themes/next/_config.yml
```

# Next主题

为什么上文我要推荐Next主题呢，因为里面已经集成了很多插件我们可以直接使用，比如

## 添加评论支持

一个好的博客怎么可以没有评论区，我们可以用 [Gitalk](https://github.com/gitalk/gitalk) 提供的评论服务。这是一个基于 GitHub issue 系统的评论服务。好处是不用像 Disqus 一样科学上网。我们首先要去 GitHub 申请一个 Application OAuth，打开 Settings, 找到 Developer settings

{% asset_img github-sidebar.png "sidebar" %}

然后点开，申请 Application OAuth。依次填好以下信息

{% asset_img github-OAuth.png "OAuth" %}

你就会被跳转到

{% asset_img github-OAuth-key.png "Keys" %}

这个页面。记下 Client ID/Secret，然后打开<span style="background-color:blue;color:white">主题配置文件</span>，找到 gitalk 的部分，改成如下形式（以我的博客为例子）

{% asset_img gitalk.png "gitalk" %}

最后，每篇博客的评论系统是需要作者手工初始化的。当然你也可以网上自行寻找脚本来完成。

## 添加 Google 统计

一个好的博客怎么可以没有统计，我们可以用 Google 提供的统计工具 [Google Analytics](https://analytics.google.com/)，注册账号，然后取得 Google 追踪 ID（Google 追踪 ID 总是以 `UA` 开头）。打开<span style="background-color:blue;color:white">主题配置文件</span>，修改 `google_analytics` 字段

```plaintext
google_analytics: UA<%%%%%%%%>
```

## 添加搜索服务

一个好的博客怎么可以没有搜索服务：

首先安装 `hexo-generator-searchdb`，在站点根目录下运行

```plaintext
$ npm install hexo-generator-searchdb --save
```

然后编辑<span style="background-color:red;color:white">站点配置文件</span> ，添加以下内容到任意区域

```plaintext
search:
  path: search.xml
  field: post
  format: html
  limit: 10000
```

最后编辑<span style="background-color:blue;color:white">主题配置文件</span>，修改`Local search`字段：

```plaintext
# Local search
local_search:
  enable: true
```

## 添加数学公式支持

一个好的博客怎么可以不是数学相关的！开启 MathJax 支持异常简单，修改<span class="theme">主题配置文件</span>中的 `MathJax Support` 字段即可

```plaintext
# MathJax Support
mathjax: true
```

# Tags & Categories

## 添加 Tags

假如你只有一个标签，只需要在文章的最顶部的 `tags` 标签下加上你要加的 `tag` 即可:

```plaintext
---
title: %%%%%%%
date: %%%%%%%
tags: <Your_tag>
---
```

假如你有多于一个标签，你可以用两种方式：

```plaintext
tags:
- tag1
- tag2
```

或者

```plaintext
tags: [tag1, tag2]
```

## 添加 Tags 页面

当你给你的文章加上 Tags 之后，你会发现博客上的 Tags 链接并不能用。点击之后会提示无法找到页面，这是因为我们还没有创建 Tags 页面。

打开终端输入以下代码

```plaintext
$ hexo new page tags
```

然后在 `<your_site>/sources/tags/` 下找到 “index.md”，打开它，在 `date` 下面加入

```plaintext
type: "tags"
comment: false #关闭标签页面的评论区域
```

效果如图

{% asset_img FILE-tags.png "FILE-tags" %}

最后打开<span style="background-color:blue;color:white">主题配置文件</span>，找到 `menu` 字段，添加 `tags` 标签

```plaintext
menu:
  home: /
  archives: /archives
  ...
  tags: /tags
```

## 添加 Categories

在博文的最上方，tags 标签下新起一行，假如 categories 标签，如下所示

```plaintext
---
title: %%%%%%%
date: %%%%%%%
tags:
categories: <Your_category>
---
```

## 添加 Categories 页面

同样的我们还没有创建 Categories 页面。

打开终端输入以下代码

```plaintext
$ hexo new page categories
```

然后在 `<your_site>/sources/categories/` 下找到 “index.md”，打开它，在 `date` 下面加入

```plaintext
type: "categories"
comment: false #关闭标签页面的评论区域
```

效果如图

{% asset_img FILE-cat.png "FILE-cat" %}

最后打开<span style="background-color:blue;color:white">主题配置文件</span>，找到 `menu` 字段，添加 `categories` 标签

```plaintext
menu:
  home: /
  archives: /archives
  ...
  categories: /categories
```

---

# 参考链接

1. [Hexo Next主题集成Gittalk](http://www.coldcrack.me/2018/07/18/Next_Gittalk/)
2. [多个 Tags 怎么分割？](https://github.com/hexojs/hexo/issues/320)
3. [Hexo使用攻略：（四）Hexo的分类和标签设置](http://ijiaober.github.io/2014/08/05/hexo/hexo-04/)
4. [Next主题](http://theme-next.iissnan.com/)
