import { useState } from "react"
import { ArrowUpIcon } from "lucide-react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { ArrowUpRightIcon, GlobeIcon } from "lucide-react"
import { v4 as uuidv4 } from "uuid"
import type { FormEvent } from "react"

import {
    Trace,
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "#components/ui/trace"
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
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupTextarea,
} from "#components/ui/input-group"
import { MarkdownRenderer } from "./markdown_renderer"
import { ChatEmptyState } from "./chat_empty"

const convo_id = uuidv4()

type AgentStatus = {
    type: "status"
    status: "in_progress" | "completed"
    message: string
}

type Source = {
    id: string
    type: "document" | "web" | "nutrition_database"
    title: string
    publisher: string
    url: string | null
    page: number | null
}

function Sources({ sources }: { sources: Source[] }) {
    if (!sources.length) return null

    return (
        <Trace>
            <TraceCollapsible defaultOpen>
                <TraceCollapsibleTrigger>
                    <TraceLine>
                        <TraceIcon>
                            <GlobeIcon />
                        </TraceIcon>

                        <TraceTitle>Used {sources.length} sources</TraceTitle>
                    </TraceLine>
                </TraceCollapsibleTrigger>

                <TraceCollapsibleContent>
                    <Trace>
                        {sources.map((source) => (
                            <a
                                key={source.id}
                                href={source.url ?? undefined}
                                target="_blank"
                                rel="noreferrer"
                                className={
                                    source.url
                                        ? "block"
                                        : "pointer-events-none block"
                                }
                            >
                                <TraceLine>
                                    <TraceTitle>{source.title}</TraceTitle>

                                    {source.url && (
                                        <TraceIcon>
                                            <ArrowUpRightIcon />
                                        </TraceIcon>
                                    )}
                                </TraceLine>

                                <p className="ml-7 text-xs text-muted-foreground">
                                    {source.publisher}
                                    {source.page != null &&
                                        ` · Page ${source.page}`}
                                </p>
                            </a>
                        ))}
                    </Trace>
                </TraceCollapsibleContent>
            </TraceCollapsible>
        </Trace>
    )
}

export default function Chat() {
    const [input, setInput] = useState("")
    const [activity, setActivity] = useState<AgentStatus | null>(null)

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
                    body: {
                        question,
                        conversation_id: convo_id,
                    },
                }
            },
        }),

        onData(dataPart) {
            console.log("Received data part:", dataPart)
            if (dataPart.type === "data-status") {
                const data = dataPart.data as AgentStatus

                setActivity(data.status === "in_progress" ? data : null)
            }
        },

        onFinish() {
            setActivity(null)
        },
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
                                                {(
                                                    message.parts as Array<{
                                                        type: string
                                                        text?: string
                                                        data?: unknown
                                                    }>
                                                ).map((part, partIndex) => {
                                                    if (part.type === "text") {
                                                        return (
                                                            <MarkdownRenderer
                                                                key={partIndex}
                                                                content={
                                                                    part.text ??
                                                                    ""
                                                                }
                                                            />
                                                        )
                                                    }

                                                    if (
                                                        part.type ===
                                                            "data-sources" &&
                                                        status === "ready"
                                                    ) {
                                                        return (
                                                            <Sources
                                                                key={partIndex}
                                                                sources={
                                                                    part.data as Source[]
                                                                }
                                                            />
                                                        )
                                                    }

                                                    return null
                                                })}
                                            </MessageContent>
                                        </Message>
                                    )}
                                </MessageScrollerItem>
                            ))}

                            {isLoading && (
                                <MessageScrollerItem>
                                    <Message align="start">
                                        <MessageContent>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <span className="animate-pulse">
                                                    {activity?.message ??
                                                        "Thinking..."}
                                                </span>
                                            </div>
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
                className="mx-auto w-full max-w-3xl border-t p-4"
            >
                <InputGroup>
                    <InputGroupTextarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a nutrition question..."
                        disabled={isLoading}
                        rows={1}
                        className="min-h-8 max-h-40"
                    />

                    <InputGroupAddon align="block-end">
                        <InputGroupButton
                            type="submit"
                            variant="default"
                            size="icon-sm"
                            className="ml-auto"
                            disabled={!input.trim() || isLoading}
                        >
                            <ArrowUpIcon />
                            <span className="sr-only">Send message</span>
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
            </form>
        </div>
    )
}
