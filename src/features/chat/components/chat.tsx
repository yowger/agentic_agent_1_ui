import { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import type { FormEvent } from "react"

import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
} from "#components/ui/message-scroller"
import { Bubble, BubbleContent } from "#components/ui/bubble"
import { Message, MessageContent } from "#components/ui/message"
import { MarkdownRenderer } from "./markdown_renderer"
import { ChatEmptyState } from "./chat_empty"

export default function Chat() {
    const [input, setInput] = useState("")

    const { messages, sendMessage, status, error } = useChat({
        transport: new DefaultChatTransport({
            api: "http://127.0.0.1:8000/chat/stream",

            prepareSendMessagesRequest: ({ messages }) => {
                const lastMessage = messages[messages.length - 1]

                const question =
                    lastMessage?.parts
                        .filter((part) => part.type === "text")
                        .map((part) => part.text)
                        .join("") ?? ""

                return {
                    body: { question },
                }
            },
        }),
    })

    const isLoading = status === "submitted" || status === "streaming"

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()

        const question = input.trim()

        if (!question || isLoading) return

        sendMessage({ text: question })
        setInput("")
    }

    function handleSuggestionClick(question: string) {
        if (isLoading) return

        sendMessage({ text: question })
    }

    return (
        <div className="flex h-screen flex-col">
            <header className="border-b p-4">
                <h1 className="text-lg font-semibold">Nutrition Assistant</h1>
            </header>

            {error && (
                <p className="p-4 text-sm text-destructive">
                    Something went wrong: {error.message}
                </p>
            )}

            <MessageScrollerProvider autoScroll>
                <MessageScroller className="min-h-0 flex-1">
                    <MessageScrollerViewport>
                        <MessageScrollerContent className="mx-auto w-full max-w-3xl space-y-4 p-4">
                            {messages.length === 0 && (
                                <ChatEmptyState
                                    onSuggestionClick={handleSuggestionClick}
                                />
                            )}

                            {messages.map((message, index) => (
                                <MessageScrollerItem
                                    key={message.id}
                                    messageId={message.id}
                                    scrollAnchor={index === messages.length - 1}
                                >
                                    {message.role === "user" ? (
                                        <Message align="end">
                                            <MessageContent>
                                                <Bubble
                                                    align="end"
                                                    variant="muted"
                                                >
                                                    <BubbleContent>
                                                        {message.parts.map(
                                                            (
                                                                part,
                                                                partIndex,
                                                            ) =>
                                                                part.type ===
                                                                "text" ? (
                                                                    <span
                                                                        key={
                                                                            partIndex
                                                                        }
                                                                    >
                                                                        {
                                                                            part.text
                                                                        }
                                                                    </span>
                                                                ) : null,
                                                        )}
                                                    </BubbleContent>
                                                </Bubble>
                                            </MessageContent>
                                        </Message>
                                    ) : (
                                        <Message align="start">
                                            <MessageContent>
                                                {message.parts.map(
                                                    (part, partIndex) =>
                                                        part.type === "text" ? (
                                                            <MarkdownRenderer
                                                                key={partIndex}
                                                                content={
                                                                    part.text
                                                                }
                                                            />
                                                        ) : null,
                                                )}
                                            </MessageContent>
                                        </Message>
                                    )}
                                </MessageScrollerItem>
                            ))}

                            {isLoading && (
                                <MessageScrollerItem>
                                    <Message align="start">
                                        <MessageContent>
                                            Thinking...
                                        </MessageContent>
                                    </Message>
                                </MessageScrollerItem>
                            )}
                        </MessageScrollerContent>
                    </MessageScrollerViewport>

                    <MessageScrollerButton />
                </MessageScroller>
            </MessageScrollerProvider>

            <form
                onSubmit={handleSubmit}
                className="mx-auto flex w-full max-w-3xl gap-2 border-t p-4"
            >
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a nutrition question..."
                    disabled={isLoading}
                    className="min-w-0 flex-1 rounded-md border px-3 py-2"
                />

                <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                >
                    Send
                </button>
            </form>
        </div>
    )
}
