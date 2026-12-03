import "./Chat.css";
import React, { useContext, useState, useEffect } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

// Extract actual code from Markdown code block
function extractCode(children) {
    return React.Children.toArray(children)
        .map((child) => {
            if (typeof child === "string") return child;
            return child.props?.children || "";
        })
        .join("");
}

function Chat() {
    const { newChat, prevChats, reply, setPrompt } = useContext(MyContext);

    const [latestReply, setLatestReply] = useState("");
    const [copiedIndex, setCopiedIndex] = useState(null);
    const [copiedCode, setCopiedCode] = useState(null);

    const suggestions = [
        {
            icon: "💻",
            title: "Write code",
            description: "Build websites and applications",
            prompt: "Help me write a clean and modern React component."
        },
        {
            icon: "📚",
            title: "Learn something",
            description: "Understand any topic easily",
            prompt: "Explain artificial intelligence in simple words."
        },
        {
            icon: "✍️",
            title: "Write something",
            description: "Create content and new ideas",
            prompt: "Give me 5 creative ideas for a new project."
        },
        {
            icon: "🧠",
            title: "Solve a problem",
            description: "Find solutions step by step",
            prompt: "Help me solve a difficult problem step by step."
        }
    ];

    // Word-by-word typing animation
    useEffect(() => {
        if (!reply) {
            setLatestReply("");
            return;
        }

        const words = reply.split(/(\s+)/);
        let index = 0;

        setLatestReply("");

        const interval = setInterval(() => {
            index++;
            setLatestReply(words.slice(0, index).join(""));

            if (index >= words.length) {
                clearInterval(interval);
            }
        }, 40);

        return () => clearInterval(interval);
    }, [reply]);

    // Copy complete AI response
    const handleCopy = async (content, index) => {
        try {
            await navigator.clipboard.writeText(content);
            setCopiedIndex(index);

            setTimeout(() => {
                setCopiedIndex(null);
            }, 2000);
        } catch (error) {
            console.error("Copy failed:", error);
            alert("Copy nahi ho paya. Please try again.");
        }
    };

    // Copy only code from a code block
    const handleCodeCopy = async (code) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(code);

            setTimeout(() => {
                setCopiedCode(null);
            }, 2000);
        } catch (error) {
            console.error("Code copy failed:", error);
            alert("Code copy nahi ho paya. Please try again.");
        }
    };

    const markdownProps = {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeHighlight],
        components: {
            pre: ({ children, ...props }) => {
                const code = extractCode(children);

                return (
                    <div className="code-block-container">
                        <div className="code-block-toolbar">
                            <span>Code</span>

                            <button
                                type="button"
                                className="code-copy-button"
                                onClick={() => handleCodeCopy(code)}
                            >
                                <i className={
                                    copiedCode === code
                                        ? "fa-solid fa-check"
                                        : "fa-regular fa-copy"
                                }></i>

                                {copiedCode === code
                                    ? "Copied!"
                                    : "Copy Code"}
                            </button>
                        </div>

                        <pre {...props}>
                            {children}
                        </pre>
                    </div>
                );
            }
        }
    };

    return (
        <>
            {newChat && prevChats.length === 0 ? (
                <div className="welcome-screen">

                    <div className="welcome-logo">
                        <span>Σ</span>
                    </div>

                    <h1>
                        Hello, I'm <span>SigmaGPT.</span>
                    </h1>

                    <h2>How can I help you today?</h2>

                    <p className="welcome-description">
                        Your intelligent AI assistant,
                        created by SHIRONI.
                    </p>

                    <div className="suggestion-grid">
                        {suggestions.map((item, index) => (
                            <button
                                className="suggestion-card"
                                key={index}
                                onClick={() => setPrompt(item.prompt)}
                            >
                                <span className="suggestion-icon">
                                    {item.icon}
                                </span>

                                <span className="suggestion-title">
                                    {item.title}
                                </span>

                                <span className="suggestion-description">
                                    {item.description}
                                </span>

                                <span className="suggestion-arrow">
                                    ↗
                                </span>
                            </button>
                        ))}
                    </div>

                    <p className="welcome-footer">
                        Created by SHIRONI
                    </p>

                </div>
            ) : (
                <div className="chats">

                    {prevChats?.map((chat, idx) => (
                        <div
                            className={
                                chat.role === "user"
                                    ? "userDiv"
                                    : "gptDiv"
                            }
                            key={idx}
                        >
                            {chat.role === "user" ? (
                                <p className="userMessage">
                                    {chat.content}
                                </p>
                            ) : (
                                <>
                                    <ReactMarkdown {...markdownProps}>
                                        {idx === prevChats.length - 1 && reply
                                            ? latestReply
                                            : chat.content}
                                    </ReactMarkdown>

                                    <div className="message-actions">
                                        <button
                                            className="copy-button"
                                            type="button"
                                            onClick={() =>
                                                handleCopy(chat.content, idx)
                                            }
                                        >
                                            <i className={
                                                copiedIndex === idx
                                                    ? "fa-solid fa-check"
                                                    : "fa-regular fa-copy"
                                            }></i>

                                            {copiedIndex === idx
                                                ? "Copied!"
                                                : "Copy"}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}

                </div>
            )}
        </>
    );
}

export default Chat;