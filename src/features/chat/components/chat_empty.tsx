
type ChatEmptyStateProps = {
    onSuggestionClick: (question: string) => void
}

const suggestions = [
    {
        title: "Food nutrition",
        description: "How much protein is in 100g of chicken?",
    },
    {
        title: "Healthy eating",
        description: "What does a healthy balanced diet look like?",
    },
    {
        title: "Nutrients",
        description: "Why is dietary fiber important?",
    },
    {
        title: "Food comparison",
        description: "Compare the nutrition of rice and oats.",
    },
]

export function ChatEmptyState({
    onSuggestionClick,
}: ChatEmptyStateProps) {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-8 px-4 text-center">
            <div className="space-y-3">
                <h2 className="text-2xl font-semibold tracking-tight">
                    Your Nutrition Assistant
                </h2>

                <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                    Ask questions about food, nutrients, and healthy eating.
                    I can help you understand nutritional information backed
                    by trusted sources.
                </p>
            </div>

            <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions.map((suggestion) => (
                    <button
                        key={suggestion.title}
                        type="button"
                        onClick={() =>
                            onSuggestionClick(suggestion.description)
                        }
                        className="rounded-xl border p-4 text-left transition-colors hover:bg-accent"
                    >
                        <p className="text-sm font-medium">
                            {suggestion.title}
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {suggestion.description}
                        </p>
                    </button>
                ))}
            </div>
        </div>
    )
}
