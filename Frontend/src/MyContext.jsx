import { createContext, useState } from "react";

export const MyContext = createContext(null);

export const MyContextProvider = ({ children }) => {
    const [allThreads, setAllThreads] = useState([]);
    const [currThreadId, setCurrThreadId] = useState(null);
    const [newChat, setNewChat] = useState(true);
    const [prompt, setPrompt] = useState("");
    const [reply, setReply] = useState(null);
    const [prevChats, setPrevChats] = useState([]);

    const contextValue = {
        allThreads,
        setAllThreads,
        currThreadId,
        setCurrThreadId,
        newChat,
        setNewChat,
        prompt,
        setPrompt,
        reply,
        setReply,
        prevChats,
        setPrevChats
    };

    return (
        <MyContext.Provider value={contextValue}>
            {children}
        </MyContext.Provider>
    );
};