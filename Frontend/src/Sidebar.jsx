import "./Sidebar.css";
import { useContext, useEffect, useCallback } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";

function Sidebar() {
    const {
        allThreads,
        setAllThreads,
        currThreadId,
        setNewChat,
        setPrompt,
        setReply,
        setCurrThreadId,
        setPrevChats
    } = useContext(MyContext);

    // Get all threads from MongoDB
    const getAllThreads = useCallback(async () => {
        try {
            const response = await fetch(
                "http://localhost:8080/api/thread"
            );

            if (!response.ok) {
                throw new Error("Failed to fetch threads");
            }

            const res = await response.json();

            const filteredData = res.map(thread => ({
                threadId: thread.threadId,
                title: thread.title
            }));

            setAllThreads(filteredData);

        } catch (err) {
            console.error("Get threads error:", err);
        }
    }, [setAllThreads]);

    // Load chat history
    useEffect(() => {
        getAllThreads();
    }, [getAllThreads, currThreadId]);

    // Create new chat
    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
    };

    // Open previous chat
    const changeThread = async (newThreadId) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/thread/${newThreadId}`
            );

            if (!response.ok) {
                throw new Error("Failed to load chat");
            }

            const res = await response.json();

            setCurrThreadId(newThreadId);
            setPrevChats(res);
            setNewChat(false);
            setPrompt("");
            setReply(null);

        } catch (err) {
            console.error("Change thread error:", err);
            alert("Unable to open chat");
        }
    };

    // Delete chat
    const deleteThread = async (threadId) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this chat?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `http://localhost:8080/api/thread/${threadId}`,
                {
                    method: "DELETE"
                }
            );

            const res = await response.json();

            if (!response.ok) {
                throw new Error(
                    res.error || "Failed to delete thread"
                );
            }

            setAllThreads(prev =>
                prev.filter(
                    thread => thread.threadId !== threadId
                )
            );

            if (threadId === currThreadId) {
                createNewChat();
            }

        } catch (err) {
            console.error("Delete thread error:", err);
            alert(err.message);
        }
    };

    return (
        <section className="sidebar">

            {/* New Chat Button */}
            <button
                onClick={createNewChat}
                className="new-chat"
                title="Create New Chat"
            >
                <img
                    src="/src/assets/blacklogo.png"
                    alt="SigmaGPT Logo"
                    className="logo"
                />

                <span>
                    <i className="fa-solid fa-pen-to-square"></i>
                </span>
            </button>

            {/* Chat History */}
            <ul className="history">

                {allThreads?.map((thread) => (

                    <li
                        key={thread.threadId}
                        className={
                            thread.threadId === currThreadId
                                ? "highlighted"
                                : ""
                        }
                    >

                        <span
                            className="thread-title"
                            onClick={() =>
                                changeThread(thread.threadId)
                            }
                        >
                            {thread.title || "New Chat"}
                        </span>

                        <i
                            className="fa-solid fa-trash"
                            title="Delete Chat"
                            onClick={() =>
                                deleteThread(thread.threadId)
                            }
                        ></i>

                    </li>

                ))}

            </ul>

            {/* Footer */}
            <div className="sign">
                <p>By SHIRONI &hearts;</p>
            </div>

        </section>
    );
}

export default Sidebar;