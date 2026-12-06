---
title: CMake is a turd-shaped gold nugget
description: CMake has a lot of things going. Its language is not one of them.
draft: true
heroImage: ../../assets/images/ajeet-mestry-UBhpOIHnazM-unsplash.jpeg
category: Software Engineering
pubDate: 2026-12-12
tags: ['cmake', 'build', 'c++', 'c', 'software']
---

Do you like CMake? Do you know people that like CMake? _Were they honest with you?_

It seems this project became a popular _seemingly despite itself_, and is now a critical part of the low-level infrastructure, instrumenting the build and packaging process for thousands and thousands of C/C++ projects. And yet, the vast majority of opinion ranges from "it's meh" to "I should burn this to the ground and go after everybody that made this project happen".

Why is that? Are we as systems engineers masochists? Are we stuck with a "good enough" solution that nobody has gotten involved in trying to make better?

Personally, my opinion of CMake is split. It is both a really powerful piece of software and really hard to use and reason about. And I think the reason why it succeeded despite the general air of dislike around it, is because it **is** a good piece of software, deep down. You just have to wipe the turd shell off first, to reveal the gold nugget inside.

# The good: it's really good at what it does

It's fairly easy today to set up a new project with CMake. Define your library, executables, test setup (copy-paste the quickstart code from your favorite testing library), the source files to compile for each. Get your dependencies with `FindPackage`, define the install tree for `CPack` to bundle into installers, and we are off to the races.

Conceptually, there isn't a lot of complexity to what the user needs to provide to let the build system effectively compile the project. Compilers need files to compile, and packagers need binaries to package. CMake allows us to define both, in a way that it can reason about what needs to be done (and when) and how to get the final artifacts for you.

The process becomes more complex once you bring file generation and "configuration" into the mix. What if you want to reference the current version in your source code, or the particular git commit, or the current build date? Or you are writing a network service that relies on gRPC to communicate, and need to generate your types from `protobuf` files? CMake can do all this, even in the case where you need to compile a binary that will then generate new source code needed for additional targets. It can figure out the dependencies, and sequence everything properly to ensure all files are properly compiled.

Then, you want to think about dependencies, because you're not going to vendor (or worse, rewrite) every dependency you need. CMake can also take that into account, by automatically fetching and unpacking dependencies and compiling them on the fly as needed. Being able to do all that through one command, and manipulating high-level concepts instead of low-level compiler flags is a really positive thing. It allows cross-platform compatibility and personalization, should people need to compile with different toolchains or platforms.

Getting started with CMake, today more than ever, is not hard, and you can get a complete solution with about 150 lines of CMake, including dependencies, tests, code generation, and packaging.

# The bad: it's unopinionated

CMake, in its desire to become the lingua franca of build systems, decided to cater to everybody. This has been mentioned several times by people working on the project: it is an explicit design goal to be able to let people convert to CMake without having to change anything in their build process. This has resulted in a lot of adoption due to the lack of friction, but it has also led to a big problem: **CMake does not have a vision**. Each potential user that needs a specific feature will get said feature implemented, oftentimes as they imagined it, without overarching design guidelines or unifying user experience throughout.

As a result of this "design committee: final boss", and especially in the early days, there were almost as many ways to do things as there are users of CMake. There is no happy path, no "Zen of CMake"; no conventions put in place to steer people in the right direction towards a "preferred" way of writing and organizing CMake code.

Modern CMake has rectified this somewhat by progressively deprecating "the old ways" and replacing them with better though-out features that feel more cohesive. The switch to targets as first-party brought a lot of order to the chaos that were CMake 2.0 scripts. The tales of many variables being created left and right, implicitly by scripts, having to remember all of their names, what they represent, and where to use them, will become runes. Now, targets hold the information about include directories and transitive dependencies, and linking the target automatically brings in all that information.

It remains, though, that onboarding into a new project that uses CMake is a non-trivial task. Legacy projects tend to not keep up to date with the latest CMake, and refactoring build system code is a lower-priority task; it's not rare to find a `cmake_minimum_required(VERSION 2.8)` when opening a repository. Even with recent CMake, the lack of conventions show through the constant questioning of "what are the targets named?" and "how am I supposed to use this dependency?". Very often, those questions can only be answered by peeking into the dependency's CMake. When they are, they are answered in the form of a code snippet (meaning you have to know how to read the snippet itself to be able to adapt it to your use-case).

All of these issues can stump even seasoned CMake users; now imagine a person new to CMake, who wants to use it to compile their code. Fortunately, the documentation for version 3.16 introduced a tutorial section, with some later versions adding more content. This is a step forward, but doesn't really touch on any of the more subtle parts of the language, or more complicated use-cases, such as code generation or dependency management.

# The ugly: the language

I think the source of all pain in the world of CMake is, well, the language itself. 9 out of 10 people would be happy with the same CMake features, but with a better language.

## It's stringly typed (really, everything is strings)

In CMake, variables are strings. Lists are strings separated either by spaces or by semicolons. What happens when you have one of those in one of the elements? If you use the list functions provided by CMake, your element gets quoted, and escapes quotes that were already present. Booleans are strings; famously, you can use "1", or "YES", or "Y", "ON", or "TRUE" (CMake is case-insensitive, so any combination of lower and uppercase letter works), and "0", "NO", "OFF" or "FALSE". Those strings do not get converted once when you specify them, oh no, they stay as string, parsed every time they need to be checked for truthiness. We like to make fun of JavaScript, and laugh from our type-safe ivory towers; but we then stoop just as low when the time comes to compile our code.
Oh, also, any non-empty string that is not one of the specific ones listed to mean false, means true. This means "FALSE " (notice the space) is parsed as true, "0N" is off, etc. If you make a typo, and don't notice it, you can end up doing the exact opposite of what you meant.

```cmake
project(test LANGUAGES CXX)

# What will this print, and what's the trick? What about the commented one?
set(VARIABLE FALSE )
#set(VARIABLE FALSE​)

message("Variable is '$\{VARIABLE}'")
if(VARIABLE)
	message("Variable is TRUE")
else()
	message("Variable is FALSE")
endif()
```

If you know a thing or two about CMake, you might be thinking right now that I've missed cache variables. It is true that cache variables are typed, however the type is nothing more than a hint for UIs to show different widgets. It's definitely possible to `set(MY_OPTION "hello" CACHE BOOL "...")` with no complaints; same with calling `cmake .. -DMY_OPTION=NOT_A_BOOLEAN`. Oh, and `-DMY_OPTION:BOOL` will not save you either. In fact, variables set in the command line simply overwrite the `set(...)` statements; you are free to redefine the type of the variable as you see fit when generating your build directory.

It's worth mentioning it again; CMake does not do _any_ type checking, and will not alert you of any suspicious-looking values that would not be matching the type assigned in the cache (or in as argument). If a path variable contains a forbidden character, if a boolean value contains a non-boolean keyword, the build will not only continue, but will probably succeed. You will probably not expect that _your CMake configuration_ specifically was where the bug lies, when you start searching where something went wrong. New users definitely won't.

## All variables exist, even if you don't define them

CMake really doesn't like when variables don't exist. CMake is also shy; instead of telling you, he will pretend they already exist but instead hold an empty string. If you make a typo, you can end up pulling your hair out before you realize the issue. If you're reading an out-of-date documentation of an external module (such as when using external dependencies that use CMake), the variable may have been renamed and nothing bad will happen. That is unless the module explicitly checks that all required information is present, which they really rarely do.

## There are no expressions

CMake is part of a very exclusive group of languages without any support for expressions. Everything you ever describe in CMake is statements. The other language I know that only has statements (and I'm using "language" rather loosely at that) is assembly.

> Yes, I know that literals _are_ expressions, and therefore my statement is technically incorrect. I should be writing about _compound expressions_ or _non-terminals_, here. Pour one for the compiler engineers, for their occupation has made it impossible for them to _not_ be pedantic about things.

Because the language does not have expressions, there are no computations that can ever be carried out. In fact, there are kind of no statements either, because all control flow is implemented as functions, or more specifically macros like what you would see in macro assemblers.

Because the language does not have expressions, CMake also lacks assignment operators. This means that there are no ways to set variables by any other way than by calling a function (namely, `set(...)`). Therefore, changing any variable requires calling a function that will set the variable from _inside its function_, before finishing execution. Therefore, you need a way to control the scope of variables, to be able to "leak" them to the caller.
Even Bash, the spiritual father of the CMake language, uses = to declare and define variables. In CMake, function calls take out parameters which will end up creating the variable after they're done executing.

You cannot know from reading the code what variables are created where, unless you know what the function does and which argument takes the name that will create the variable. And because of the lack of any convention, it's anybody's guess which argument is the one that defines the name of the output variable. And sometimes, it's not even possible, or only a base name can be given. In all cases, variables are silently overwritten, with no warning or trace.
This pattern is sanctioned by CMake as the right way to do things ... because it's the only way to do things. The CMake language can only have side effects. In a way, it's the anti-Haskell.

# A look outside

## C\#'s build system

C# projects will implicitly compile all `*.cs` files under its project root (an XML file with a `.csproj` extension). The convention becomes "all C# files at the root and in any subfolders are compiled under this project". A single project can only have a single target. To build a library and tests, you'll need two projects; one for the library implementation, and the second for your unit tests, referencing the project and your unit testing library of choice. Additional configuration, such as preprocessor defines, go in each `.csproj`.

Code generation can be integrated by specifying a command to execute as a custom task, and registering it to execute before the main compilation.

## ... is also a C/C++ build system

When using Visual Studio on Windows for C/C++ projects, the exact same build system is used. Since it's Windows-specific in this case, it cannot be used for cross-platform projects. However, many of the concepts above still work: it's possible for the build system to automatically find files to compile in a specific folder

# Side-stepping the interface

At this point, you may agree with me that, yeah, CMake the language is not the greatest, but still disagree that we need to overhaul it. After all, it's merely a description of the build system, an instrumental goal only required to allow for the possibility of building the actual code of the actual project you're working on.

However, I argue this code is just as, if not more important than the actual project. Failures in this code render the project inoperable; therefore extra care should be taken that this code is understood, easy to use and reliable.
Are changes made to CMake code reviewed with as much scrutiny as the main project code, or are they brushed over quickly, with a background thought of "this is probably fine"? Do you have "the CMake guy" in the team that ends up fixing most issues because other people don't know what's going on?
Would this be acceptable with C++ code?

In the next part, we'll explore other approaches to interfacing with CMake, starting with a neat trick to make those experiments actually work.
