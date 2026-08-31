"use client";

import { useState } from "react";
import { openApiSpec } from "../../docs/openapi.js";

export default function DocsPage() {
  const [bearerToken, setBearerToken] = useState("");
  const [selectedTag, setSelectedTag] = useState("ALL");
  const [expandedEndpoints, setExpandedEndpoints] = useState({});
  const [activeRequestData, setActiveRequestData] = useState({});
  const [responses, setResponses] = useState({});
  const [loadingMap, setLoadingMap] = useState({});

  // Group paths by tags
  const tags = ["ALL", "System", "Authentication", "Books", "Authors", "Categories", "Shopping Cart", "Orders", "Reviews"];

  const endpointList = [];
  Object.entries(openApiSpec.paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, def]) => {
      endpointList.push({
        id: `${method.toUpperCase()}_${path}`,
        path,
        method: method.toUpperCase(),
        tag: def.tags ? def.tags[0] : "General",
        summary: def.summary,
        description: def.description,
        security: def.security,
        parameters: def.parameters || [],
        requestBody: def.requestBody,
        responses: def.responses,
      });
    });
  });

  const filteredEndpoints =
    selectedTag === "ALL"
      ? endpointList
      : endpointList.filter((item) => item.tag.toLowerCase() === selectedTag.toLowerCase());

  function toggleExpand(id) {
    setExpandedEndpoints((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function getBadgeClass(method) {
    switch (method) {
      case "GET":
        return "badge-get";
      case "POST":
        return "badge-post";
      case "PUT":
        return "badge-put";
      case "PATCH":
        return "badge-patch";
      case "DELETE":
        return "badge-delete";
      default:
        return "badge-info";
    }
  }

  async function executeEndpoint(endpoint) {
    const key = endpoint.id;
    setLoadingMap((prev) => ({ ...prev, [key]: true }));

    const reqState = activeRequestData[key] || {};
    let url = endpoint.path;

    // Substitute path parameters e.g. {id}, {itemId}
    if (endpoint.parameters) {
      endpoint.parameters.forEach((param) => {
        if (param.in === "path") {
          const val = reqState[`param_${param.name}`] || "1";
          url = url.replace(`{${param.name}}`, encodeURIComponent(val));
        }
      });

      // Append query parameters
      const queryParams = new URLSearchParams();
      endpoint.parameters.forEach((param) => {
        if (param.in === "query") {
          const val = reqState[`param_${param.name}`];
          if (val) {
            queryParams.append(param.name, val);
          }
        }
      });
      const qStr = queryParams.toString();
      if (qStr) {
        url += `?${qStr}`;
      }
    }

    const headers = { "Content-Type": "application/json" };
    if (bearerToken) {
      headers["Authorization"] = `Bearer ${bearerToken.trim()}`;
    }

    const options = {
      method: endpoint.method,
      headers,
    };

    if (endpoint.method !== "GET" && endpoint.method !== "DELETE") {
      let bodyContent = reqState.body;
      if (bodyContent === undefined && endpoint.requestBody) {
        const schema = endpoint.requestBody.content?.["application/json"]?.schema;
        if (schema?.properties) {
          const sampleObj = {};
          Object.entries(schema.properties).forEach(([k, v]) => {
            sampleObj[k] = v.example !== undefined ? v.example : "";
          });
          bodyContent = JSON.stringify(sampleObj, null, 2);
        }
      }

      if (bodyContent && bodyContent.trim()) {
        options.body = bodyContent;
      }
    }

    try {
      const res = await fetch(url, options);
      const data = await res.json().catch(() => ({ status: res.status, text: res.statusText }));
      setResponses((prev) => ({
        ...prev,
        [key]: {
          status: `${res.status} ${res.statusText}`,
          data,
        },
      }));
    } catch (err) {
      setResponses((prev) => ({
        ...prev,
        [key]: {
          status: "Network / Fetch Error",
          error: err.message,
        },
      }));
    } finally {
      setLoadingMap((prev) => ({ ...prev, [key]: false }));
    }
  }

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          📖 OpenAPI Specification & Interactive Explorer
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Explore and execute requests against all Book Store REST API endpoints. You can supply a Bearer Token below to authenticate authorized routes.
        </p>
      </div>

      {/* Global Auth Bar */}
      <div className="card" style={{ padding: "1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>🔑 Global Bearer Token:</span>
          <input
            type="text"
            className="text-input"
            style={{ fontSize: "0.85rem" }}
            placeholder="Paste JWT token here (or get one from the Dashboard quick login)"
            value={bearerToken}
            onChange={(e) => setBearerToken(e.target.value)}
          />
          {bearerToken && (
            <button onClick={() => setBearerToken("")} className="btn btn-secondary btn-sm">
              Clear
            </button>
          )}
          <a href="/api/docs/openapi.json" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            View raw openapi.json &rarr;
          </a>
        </div>
      </div>

      {/* Tags Filter */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
        {tags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={`btn btn-sm ${selectedTag === tag ? "btn-primary" : "btn-secondary"}`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Endpoints Accordion List */}
      <div>
        {filteredEndpoints.map((ep) => {
          const isExpanded = expandedEndpoints[ep.id];
          const resp = responses[ep.id];
          const isLoading = loadingMap[ep.id];
          const reqState = activeRequestData[ep.id] || {};

          return (
            <div key={ep.id} className="endpoint-item">
              <div className="endpoint-summary" onClick={() => toggleExpand(ep.id)}>
                <span className={`badge ${getBadgeClass(ep.method)}`}>{ep.method}</span>
                <span className="endpoint-path">{ep.path}</span>
                <span className="endpoint-desc">{ep.summary}</span>
                {ep.security && <span style={{ fontSize: "0.8rem", color: "var(--accent-warning)" }}>🔒 Auth</span>}
                <span style={{ color: "var(--text-muted)", marginLeft: "auto" }}>{isExpanded ? "▲" : "▼"}</span>
              </div>

              {isExpanded && (
                <div className="endpoint-details">
                  <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>
                    {ep.description || ep.summary}
                  </p>

                  {/* Parameters */}
                  {ep.parameters.length > 0 && (
                    <div style={{ marginBottom: "1rem" }}>
                      <strong style={{ display: "block", marginBottom: "0.5rem", color: "var(--text-primary)" }}>
                        Parameters:
                      </strong>
                      <div style={{ display: "grid", gap: "0.5rem" }}>
                        {ep.parameters.map((param) => (
                          <div key={param.name} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem", width: "120px" }}>
                              {param.name} {param.required && <span style={{ color: "var(--accent-danger)" }}>*</span>}
                            </span>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", width: "60px" }}>
                              ({param.in})
                            </span>
                            <input
                              type="text"
                              className="text-input"
                              style={{ padding: "0.3rem 0.6rem", fontSize: "0.85rem" }}
                              placeholder={param.description || `Enter ${param.name}`}
                              value={reqState[`param_${param.name}`] || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setActiveRequestData((prev) => ({
                                  ...prev,
                                  [ep.id]: {
                                    ...(prev[ep.id] || {}),
                                    [`param_${param.name}`]: val,
                                  },
                                }));
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Request Body Editor for non-GET */}
                  {ep.method !== "GET" && ep.method !== "DELETE" && (
                    <div style={{ marginBottom: "1rem" }}>
                      <strong style={{ display: "block", marginBottom: "0.5rem", color: "var(--text-primary)" }}>
                        Request Body (JSON):
                      </strong>
                      <textarea
                        className="code-editor"
                        style={{ minHeight: "90px" }}
                        placeholder="Enter JSON request payload"
                        value={
                          reqState.body !== undefined
                            ? reqState.body
                            : (() => {
                                const schema = ep.requestBody?.content?.["application/json"]?.schema;
                                if (schema?.properties) {
                                  const obj = {};
                                  Object.entries(schema.properties).forEach(([k, v]) => {
                                    obj[k] = v.example !== undefined ? v.example : "";
                                  });
                                  return JSON.stringify(obj, null, 2);
                                }
                                return "{}";
                              })()
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          setActiveRequestData((prev) => ({
                            ...prev,
                            [ep.id]: {
                              ...(prev[ep.id] || {}),
                              body: val,
                            },
                          }));
                        }}
                      />
                    </div>
                  )}

                  <button
                    onClick={() => executeEndpoint(ep)}
                    disabled={isLoading}
                    className="btn btn-primary btn-sm"
                    style={{ marginBottom: "1rem" }}
                  >
                    {isLoading ? "Executing..." : `Try It: ${ep.method} ${ep.path}`}
                  </button>

                  {/* Response Inspector */}
                  {resp && (
                    <div style={{ marginTop: "1rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                        <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>Response:</span>
                        <span className="badge badge-info">{resp.status}</span>
                      </div>
                      <div className="response-box">{JSON.stringify(resp.data || resp, null, 2)}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
