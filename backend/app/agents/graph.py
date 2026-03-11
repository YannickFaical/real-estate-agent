from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, ToolMessage
from langgraph.graph import StateGraph, END
from app.agents.state import AgentState
from app.agents.prompts import SYSTEM_PROMPT
from app.config import get_settings

settings = get_settings()


def build_agent_graph(tools: list):
    llm = ChatOllama(
        base_url=settings.ollama_base_url,
        model=settings.ollama_model,
        temperature=0,
    )
    llm_with_tools = llm.bind_tools(tools)
    tools_by_name = {tool.name: tool for tool in tools}

    def assistant_node(state: AgentState):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
        response = llm_with_tools.invoke(messages)
        return {"messages": [response]}

    def tools_node(state: AgentState):
        last_message = state["messages"][-1]
        tool_messages: list[ToolMessage] = []
        for tool_call in getattr(last_message, "tool_calls", []):
            tool = tools_by_name[tool_call["name"]]
            result = tool.invoke(tool_call["args"])
            tool_messages.append(
                ToolMessage(content=str(result), tool_call_id=tool_call["id"])
            )
        return {"messages": tool_messages}

    def router(state: AgentState):
        last_message = state["messages"][-1]
        if getattr(last_message, "tool_calls", []):
            return "tools"
        return END

    builder = StateGraph(AgentState)
    builder.add_node("assistant", assistant_node)
    builder.add_node("tools", tools_node)
    builder.set_entry_point("assistant")
    builder.add_conditional_edges("assistant", router, {"tools": "tools", END: END})
    builder.add_edge("tools", "assistant")
    return builder.compile()
