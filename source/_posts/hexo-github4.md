---
title: "[Hexo] 在 GitHub 上搭建博客 (4)"
date: 2017-03-22 12:40:15
updated: 2024-11-17 13:26:44
categories: Hexo
tags:
  - GitHub
  - Hexo
---

这一次，我们要让我们的博客变得更加丰富多彩，首先就是给博客文章插各种各样漂亮的图片。主要包括

- 如何添加图片
- 添加CSS支持

<!-- more -->

# 添加图片

首先我们要启用资源文件夹，打开<span style="background-color:red;color:white">站点配置文件</span> ，找到 `Writing` 字段：

```plaintext
# Writing
new_post_name: :title.md # File name of new posts
default_layout: post
titlecase: false # Transform title into titlecase
external_link: true # Open external links in new tab
filename_case: 0
render_drafts: false
post_asset_folder: false
relative_link: false
future: true
highlight:
  enable: true
  line_number: true
  auto_detect: false
  tab_replace:
```

其中有一个参数叫做 `post_asset_folder`，将它改为 `true`。这样每次我们用 `hexo new <"new post">` 的时候，它就会在 “_post” 文件夹下自动创建一个同名文件夹，所有和这篇博文相关的东西（比如图片）都可以放到哪里去，比如

```plaintext
$ hexo new test
```

然后 “_post” 文件夹下就会出现同名的文件和文件夹

{% asset_img FILE-image.png "FILE-image" %}

然后我们拷贝一张测试图片（”test-image.png”）到 “test” 文件夹里

{% asset_img FILE-testimage.png "FILE-testimage" %}

接着在 “test.md” 中写入

```plaintext
{% asset_img test-image.png "test-image" %}
```

效果如图

{% asset_img FILE-markdown.png "FILE-markdown" %}

# 使用CSS

因为 Markdown 本身是基于 HTML 的，所以我们只需要直接使用即可

## 内联使用

比如 <span style="background-color:red;color:white">我是红底白字</span> 就是通过以下代码直接生成

```plaintext
<span style="background-color:red;color:white">我是红底白字</span> 
```

## 外部使用

Next主题会自动加载如下文件夹下的所有CSS

```plaintext
<your_site>/themes/next/source/css/
```

我们可以修改其中的 “main.styl” 文件，加入以下代码：

```plaintext
// My Css
// --------------------------------------------------
@import "_mycss/mycss";
```

然后创建 “_mycss” 文件夹，在里面创建 “mycss.styl”。这个 CSS
文件将会被自动加载。

---

# 参考链接

1. [Hexo官方文档 - 资源文件夹](https://hexo.io/zh-cn/docs/asset-folders.html)
2. [hexo博客图片问题](http://www.jianshu.com/p/c2ba9533088a)
3. [Hexo博客主题NexT使用自定义的CSS样式](https://segmentfault.com/a/1190000003846777)
