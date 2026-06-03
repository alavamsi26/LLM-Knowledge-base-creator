---
title: "LLM Agent"
type: entity
tags: [llm, agent, tool, automation]
created: 2026-06-02
updated: 2026-06-02
sources: ["raw/trading-llm-knowledge-base-tweet.txt"]
confidence: medium
---

# LLM Agent

## Overview

An LLM agent is a model-driven automation layer that reads wiki content, answers questions, and produces new markdown artifacts. In an LLM-powered knowledge base, the agent is responsible for generating summaries, concept pages, and visual outputs.

## Characteristics

- consumes structured markdown and raw source files
- creates or updates wiki pages based on user prompts
- can generate derived outputs like slide decks, charts, or research summaries
- often used together with CLI tooling for query workflows

## Common Strategies

- feed the LLM agent the current wiki state when asking complex questions
- use the agent to generate new content and then file it back into the wiki
- treat the agent as the curator rather than editing the wiki manually
- augment the agent with local search or retrieval tools for larger knowledge bases

## Related Entities

- [[entities/obsidian]]
- [[concepts/llm-powered-knowledge-bases]]

## Sources

- raw/trading-llm-knowledge-base-tweet.txt