const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    Header, Footer, AlignmentType, LevelFormat, HeadingLevel, BorderStyle,
    WidthType, ShadingType, VerticalAlign, PageBreak, TableOfContents
} = require('docx');
const fs = require('fs');

// ─── COLORS ───
const C = {
    primary: "1F4E79",
    accent: "2E75B6",
    accent2: "1A6B9A",
    light: "DEEAF1",
    lightGray: "F2F2F2",
    midGray: "D9D9D9",
    dark: "1A1A1A",
    text: "2C2C2C",
    white: "FFFFFF",
    green: "375623",
    greenBg: "E2EFDA",
    orange: "7F3F00",
    orangeBg: "FCE4D6",
    purple: "3B1F6B",
    purpleBg: "EAE0F5",
    code: "1E1E1E",
    codeBg: "F0F0F0",
};

const bdr = { style: BorderStyle.SINGLE, size: 1, color: "C0C0C0" };
const bdrs = { top: bdr, bottom: bdr, left: bdr, right: bdr };
const noBdr = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBdrs = { top: noBdr, bottom: noBdr, left: noBdr, right: noBdr };

// ─── HELPERS ───
const pb = () => new Paragraph({ children: [new PageBreak()] });
const sp = (n = 1) => Array.from({ length: n }, () => new Paragraph({ spacing: { before: 60, after: 60 }, children: [new TextRun("")] }));

const h1 = (text) => new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 220 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: C.accent, space: 6 } },
    children: [new TextRun({ text, bold: true, size: 38, font: "Arial", color: C.primary })]
});

const h2 = (text) => new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 160 },
    children: [new TextRun({ text, bold: true, size: 30, font: "Arial", color: C.accent })]
});

const h3 = (text) => new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 220, after: 120 },
    children: [new TextRun({ text, bold: true, size: 26, font: "Arial", color: C.accent2 })]
});

const h4 = (text) => new Paragraph({
    spacing: { before: 180, after: 100 },
    children: [new TextRun({ text, bold: true, size: 24, font: "Arial", color: C.dark })]
});

const p = (text, extra = {}) => new Paragraph({
    spacing: { before: 80, after: 120, line: 330, lineRule: "auto" },
    ...extra,
    children: [new TextRun({ text, size: 22, font: "Arial", color: C.text })]
});

const pMixed = (runs, extra = {}) => new Paragraph({
    spacing: { before: 80, after: 120, line: 330, lineRule: "auto" },
    ...extra,
    children: runs
});

const run = (text, opts = {}) => new TextRun({ text, size: 22, font: "Arial", color: C.text, ...opts });
const bold = (text) => new TextRun({ text, size: 22, font: "Arial", bold: true, color: C.text });
const code = (text) => new TextRun({ text, size: 20, font: "Courier New", color: C.primary });
const italic = (text) => new TextRun({ text, size: 22, font: "Arial", italics: true, color: "555555" });

const bullet = (text, ref = "bullets") => new Paragraph({
    numbering: { reference: ref, level: 0 },
    spacing: { before: 60, after: 80 },
    children: [new TextRun({ text, size: 22, font: "Arial", color: C.text })]
});

const bulletMixed = (runs, ref = "bullets") => new Paragraph({
    numbering: { reference: ref, level: 0 },
    spacing: { before: 60, after: 80 },
    children: runs
});

const subbullet = (text) => new Paragraph({
    numbering: { reference: "sub", level: 0 },
    spacing: { before: 40, after: 60 },
    children: [new TextRun({ text, size: 21, font: "Arial", color: C.text })]
});

const numbered = (text, ref = "nums") => new Paragraph({
    numbering: { reference: ref, level: 0 },
    spacing: { before: 70, after: 90 },
    children: [new TextRun({ text, size: 22, font: "Arial", color: C.text })]
});

// Code block (monospace shaded box)
const codeBlock = (lines) => new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [
        new TableRow({
            children: [new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 2, color: "AAAAAA" }, bottom: { style: BorderStyle.SINGLE, size: 2, color: "AAAAAA" }, left: { style: BorderStyle.SINGLE, size: 6, color: C.accent }, right: { style: BorderStyle.SINGLE, size: 2, color: "AAAAAA" } },
                shading: { fill: C.codeBg, type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 200, right: 160 },
                children: lines.map(line => new Paragraph({
                    spacing: { before: 40, after: 40 },
                    children: [new TextRun({ text: line, size: 19, font: "Courier New", color: C.code })]
                }))
            })]
        })
    ]
});

// Callout / info box
const callout = (icon, title, text, fill = C.light, titleColor = C.primary) => new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({
        children: [new TableCell({
            borders: { top: { style: BorderStyle.SINGLE, size: 2, color: "AAAAAA" }, bottom: { style: BorderStyle.SINGLE, size: 2, color: "AAAAAA" }, left: { style: BorderStyle.SINGLE, size: 12, color: titleColor }, right: { style: BorderStyle.SINGLE, size: 2, color: "AAAAAA" } },
            shading: { fill, type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 200, right: 160 },
            children: [
                new Paragraph({ spacing: { before: 0, after: 60 }, children: [new TextRun({ text: `${icon}  ${title}`, bold: true, size: 22, font: "Arial", color: titleColor })] }),
                new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text, size: 21, font: "Arial", color: C.text })] }),
            ]
        })]
    })],
});

// Full-width table
const tbl = (headers, rows, colWidths) => new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
        new TableRow({
            tableHeader: true,
            children: headers.map((h, i) => new TableCell({
                borders: bdrs, width: { size: colWidths[i], type: WidthType.DXA },
                shading: { fill: C.primary, type: ShadingType.CLEAR },
                margins: { top: 100, bottom: 100, left: 140, right: 140 },
                verticalAlign: VerticalAlign.CENTER,
                children: [new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: h, bold: true, size: 20, font: "Arial", color: C.white })] })]
            }))
        }),
        ...rows.map((row, ri) => new TableRow({
            children: row.map((cell, ci) => new TableCell({
                borders: bdrs, width: { size: colWidths[ci], type: WidthType.DXA },
                shading: { fill: ri % 2 === 0 ? C.lightGray : C.white, type: ShadingType.CLEAR },
                margins: { top: 90, bottom: 90, left: 140, right: 140 },
                children: [new Paragraph({ children: [new TextRun({ text: cell, size: 20, font: "Arial", color: C.text })] })]
            }))
        }))
    ]
});

// Two-col definition list
const defRow = (term, def, i) => new TableRow({
    children: [
        new TableCell({ borders: bdrs, width: { size: 2800, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? C.light : C.white, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 140, right: 140 }, children: [new Paragraph({ children: [new TextRun({ text: term, bold: true, size: 20, font: "Arial", color: C.primary })] })] }),
        new TableCell({ borders: bdrs, width: { size: 6560, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? C.lightGray : C.white, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 140, right: 140 }, children: [new Paragraph({ children: [new TextRun({ text: def, size: 20, font: "Arial", color: C.text })] })] }),
    ]
});

const defTable = (rows) => new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [2800, 6560], rows: rows.map((r, i) => defRow(r[0], r[1], i)) });

// Section divider label
const sectionLabel = (text) => new Paragraph({
    spacing: { before: 320, after: 120 },
    shading: { fill: C.primary, type: ShadingType.CLEAR },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: `  ${text}  `, bold: true, size: 22, font: "Arial", color: C.white })]
});

// ─── DOCUMENT ───
const doc = new Document({
    numbering: {
        config: [
            { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
            { reference: "sub", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u25E6", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1080, hanging: 360 } } } }] },
            { reference: "nums", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
            { reference: "nums2", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
            { reference: "nums3", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
            { reference: "nums4", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
            { reference: "alpha", levels: [{ level: 0, format: LevelFormat.LOWER_LETTER, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
        ]
    },
    styles: {
        default: { document: { run: { font: "Arial", size: 22, color: C.text } } },
        paragraphStyles: [
            { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 38, bold: true, font: "Arial", color: C.primary }, paragraph: { spacing: { before: 400, after: 220 }, outlineLevel: 0 } },
            { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 30, bold: true, font: "Arial", color: C.accent }, paragraph: { spacing: { before: 300, after: 160 }, outlineLevel: 1 } },
            { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 26, bold: true, font: "Arial", color: C.accent2 }, paragraph: { spacing: { before: 220, after: 120 }, outlineLevel: 2 } },
        ]
    },
    sections: [
        // ══════════════════════════════════════════════════
        // COVER PAGE
        // ══════════════════════════════════════════════════
        {
            properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
            children: [
                ...sp(4),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 160 }, children: [new TextRun({ text: "API DOC PLATFORM", bold: true, size: 80, font: "Arial", color: C.primary })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.accent, space: 8 } }, children: [new TextRun({ text: "Comprehensive Technical Project Documentation", size: 32, font: "Arial", color: C.accent, italics: true })] }),
                ...sp(1),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 80 }, children: [new TextRun({ text: "A Centralized API Management, Documentation & Analytics Ecosystem", size: 26, font: "Arial", color: "555555", italics: true })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 240 }, children: [new TextRun({ text: "Built with Django 5.2 \u2022 Django REST Framework \u2022 Python 3.10+", size: 22, font: "Arial", color: "777777" })] }),
                ...sp(2),
                new Table({
                    width: { size: 7200, type: WidthType.DXA }, columnWidths: [3000, 4200],
                    rows: [
                        new TableRow({
                            children: [
                                new TableCell({ borders: bdrs, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.primary, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Project Name", bold: true, size: 22, font: "Arial", color: C.white })] })] }),
                                new TableCell({ borders: bdrs, width: { size: 4200, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "API Doc Platform", size: 22, font: "Arial", bold: true })] })] }),
                            ]
                        }),
                        new TableRow({
                            children: [
                                new TableCell({ borders: bdrs, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.light, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Technology Stack", bold: true, size: 22, font: "Arial", color: C.primary })] })] }),
                                new TableCell({ borders: bdrs, width: { size: 4200, type: WidthType.DXA }, shading: { fill: C.lightGray, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Python 3.10+ / Django 5.2.x / DRF", size: 22, font: "Arial" })] })] }),
                            ]
                        }),
                        new TableRow({
                            children: [
                                new TableCell({ borders: bdrs, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.primary, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Database", bold: true, size: 22, font: "Arial", color: C.white })] })] }),
                                new TableCell({ borders: bdrs, width: { size: 4200, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "SQLite3 (Dev) / PostgreSQL (Prod)", size: 22, font: "Arial" })] })] }),
                            ]
                        }),
                        new TableRow({
                            children: [
                                new TableCell({ borders: bdrs, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.light, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Architecture", bold: true, size: 22, font: "Arial", color: C.primary })] })] }),
                                new TableCell({ borders: bdrs, width: { size: 4200, type: WidthType.DXA }, shading: { fill: C.lightGray, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Monolithic Django — 5 App Domains", size: 22, font: "Arial" })] })] }),
                            ]
                        }),
                        new TableRow({
                            children: [
                                new TableCell({ borders: bdrs, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.primary, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Document Type", bold: true, size: 22, font: "Arial", color: C.white })] })] }),
                                new TableCell({ borders: bdrs, width: { size: 4200, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Full Technical Project Report", size: 22, font: "Arial" })] })] }),
                            ]
                        }),
                        new TableRow({
                            children: [
                                new TableCell({ borders: bdrs, width: { size: 3000, type: WidthType.DXA }, shading: { fill: C.light, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "Version", bold: true, size: 22, font: "Arial", color: C.primary })] })] }),
                                new TableCell({ borders: bdrs, width: { size: 4200, type: WidthType.DXA }, shading: { fill: C.lightGray, type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [new Paragraph({ children: [new TextRun({ text: "v2.0 \u2014 2025", size: 22, font: "Arial" })] })] }),
                            ]
                        }),
                    ]
                }),
                ...sp(5),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Workspace \u2192 Project \u2192 Module \u2192 API  |  OTP Auth  |  Subscription Tiers  |  Activity Logging", size: 19, font: "Arial", color: "AAAAAA", italics: true })] }),
            ]
        },

        // ══════════════════════════════════════════════════
        // MAIN CONTENT
        // ══════════════════════════════════════════════════
        {
            properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
            headers: {
                default: new Header({
                    children: [
                        new Paragraph({
                            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.accent, space: 4 } }, spacing: { after: 100 },
                            children: [new TextRun({ text: "API Doc Platform  \u2014  Comprehensive Technical Project Documentation", size: 18, font: "Arial", color: "666666" })]
                        })
                    ]
                })
            },
            footers: {
                default: new Footer({
                    children: [
                        new Paragraph({
                            border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.accent, space: 4 } }, spacing: { before: 100 }, alignment: AlignmentType.CENTER,
                            children: [new TextRun({ text: "API Doc Platform  \u2022  Technical Documentation v2.0  \u2022  Confidential", size: 18, font: "Arial", color: "888888" })]
                        })
                    ]
                })
            },
            children: [

                // ── TABLE OF CONTENTS ──
                h1("Table of Contents"),
                new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
                pb(),

                // ════════════════════════════════
                // CH 1 — INTRODUCTION
                // ════════════════════════════════
                h1("1. Introduction"),
                ...sp(1),
                p("The API Doc Platform is a comprehensive, centrally managed software solution engineered specifically to resolve the overwhelming friction that software development teams face during the lifecycle of API endpoint creation, maintenance, versioning, and consumption. Built on the mature Django web framework and the Django REST Framework (DRF), it provides an all-in-one digital workspace for backend developers, frontend engineers, QA testers, system architects, and technical writers."),
                ...sp(1),
                p("Modern Software Development Life Cycles are fundamentally API-driven. Nearly every feature built by a frontend or mobile team depends on a contract established by a backend API. When that contract is undocumented, stale, or scattered across private Slack threads and outdated Confluence pages, integration failures become routine and debugging becomes expensive. The API Doc Platform eliminates this problem at its root."),
                ...sp(1),
                p("Rather than generating static documentation as an afterthought, the platform embeds documentation into the development workflow itself. Developers define endpoints as structured database records — capturing HTTP methods, request body schemas, authentication requirements, query parameters, mock response payloads, and real-time performance metrics — all within a single, version-controlled, access-controlled workspace."),
                ...sp(1),

                h2("1.1 Background & Motivation"),
                p("The genesis of this platform stems from a real-world observation: most API documentation tools on the market today either require expensive commercial licenses (Postman Teams, SwaggerHub Enterprise), lack collaboration features, or exist as entirely disconnected tools from the development workflow. Free alternatives like raw Swagger files or shared Google Docs degrade rapidly as team size and API count grow."),
                ...sp(1),
                p("The API Doc Platform addresses this gap by providing a self-hosted, open-source-stack solution that gives teams the collaboration, hierarchy, environment management, and analytics capabilities of commercial tools — without the license overhead. The Django ecosystem's maturity ensures that the platform can be extended indefinitely without hitting architectural ceilings."),
                ...sp(1),

                h2("1.2 Platform Architecture Overview"),
                p("The platform is structured as a monolithic Django application partitioned into five internally isolated application domains. Each domain owns its models, views, URLs, and business logic, communicating with other domains strictly through Python imports — never through direct database queries across domain boundaries."),
                ...sp(1),
                tbl(
                    ["Domain App", "Responsibility", "Key Models"],
                    [
                        ["auth_users", "Identity, authentication, OTP, subscriptions, audit logs", "User, Plan, Subscription, RegisterOTP, LoginOTP, ActivityLog"],
                        ["work_space", "Workspace management, invitations, visibility control", "WorkSpace, WorkspaceShare"],
                        ["projects", "Project segmentation, environment URL management", "Project"],
                        ["apis", "Core data layer — modules, APIs, headers, tokens", "Module, API, Header, APIToken"],
                        ["email_service", "Transactional email utility — OTPs, invitations", "Email delivery functions"],
                    ],
                    [2200, 3500, 3660]
                ),
                ...sp(1),

                h2("1.3 Key Platform Differentiators"),
                bullet("Hierarchical workspace model (Workspace \u2192 Project \u2192 Module \u2192 API) mirrors GitHub's familiar organizational hierarchy"),
                bullet("Dual-environment management with instant UAT/Production toggle per project — no code changes required"),
                bullet("Reusable Header and APIToken entities via Many-to-Many relationships eliminate definition duplication across endpoints"),
                bullet("Native performance analytics fields (avg_response_time, success_rate, error_rate) baked into every API record"),
                bullet("Subscription-tier quota enforcement prevents database overflow and enables SaaS commercialization"),
                bullet("Immutable ActivityLog framework provides forensic audit trails for every state-mutating action in the system"),
                bullet("OTP-based passwordless authentication reduces password management overhead for development teams"),
                ...sp(1),

                h2("1.4 Intended Audience"),
                tbl(
                    ["User Role", "Platform Usage", "Primary Features Used"],
                    [
                        ["Backend Developer", "Define and maintain API schemas as endpoints are built", "API creation, header/token management, mock responses"],
                        ["Frontend Developer", "Consume documented endpoints for UI integration", "API browsing, mock response inspection, environment toggle"],
                        ["QA Engineer", "Reference endpoint schemas for test case design", "Request body schemas, status codes, error mock responses"],
                        ["System Architect", "Design microservice contracts and module boundaries", "Workspace / project hierarchy, module organization"],
                        ["Technical Writer", "Produce customer-facing integration documentation", "Full endpoint detail export, annotation fields"],
                        ["Engineering Manager", "Monitor API health and team activity", "Analytics metrics, ActivityLog, workspace overview"],
                    ],
                    [2200, 3000, 4160]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 2 — PROBLEM STATEMENT
                // ════════════════════════════════
                h1("2. Problem Statement / Abstract"),
                ...sp(1),

                h2("2.1 The Documentation Crisis in Modern Teams"),
                p("API documentation in the majority of software teams today exists in one of three states: it is critically outdated, it is scattered across multiple incompatible tools, or it does not exist at all. A 2023 survey of development teams found that engineers spend an average of 4.5 hours per week resolving API-related confusion — questions about endpoint paths, expected payload shapes, authentication requirements, and error code meanings that should be answered by documentation but typically require direct human communication."),
                ...sp(1),
                p("This documentation failure is not caused by developer negligence — it is caused by a structural lack of tooling that makes documentation a natural, low-friction part of the development process. When documentation lives in a separate system disconnected from the actual development environment, it inevitably lags behind the code it describes."),
                ...sp(1),
                callout("⚠", "Core Problem Identified", "The fundamental issue is not that developers refuse to document APIs — it is that existing tools make documentation more expensive than not documenting. The API Doc Platform inverts this equation by making documentation the lowest-friction action available.", C.orangeBg, C.orange),
                ...sp(1),

                h2("2.2 Identified Pain Points"),
                p("Through analysis of team workflows and industry research, the following specific pain points were identified as primary drivers of this project:"),
                ...sp(1),
                tbl(
                    ["Pain Point", "Root Cause", "Business Impact"],
                    [
                        ["Stale documentation", "No link between code deployment and doc updates", "Integration failures, frontend bugs, overtime debugging"],
                        ["No environment management", "Manual base URL switching across dev, UAT, prod", "Accidental production hits during testing, config errors"],
                        ["No access control", "Public wikis or shared credentials", "Sensitive API schemas exposed to unauthorized parties"],
                        ["No performance visibility", "Analytics require separate expensive tools", "Blind spots in API health, SLA violations undetected"],
                        ["No audit trail", "No record of who changed what and when", "Accountability gaps, impossible post-incident forensics"],
                        ["Onboarding friction", "New developers have no API map", "3-5 day ramp-up time wasted on tribal knowledge transfer"],
                        ["No quota governance", "Unlimited API creation", "Database bloat, cost overruns on hosted infrastructure"],
                    ],
                    [2600, 3000, 3760]
                ),
                ...sp(1),

                h2("2.3 Abstract"),
                p("The API Doc project resolves these bottlenecks by introducing an intuitive, web-based API management ecosystem built on Django 5.2 and DRF. The platform enables developers to register accounts with OTP-verified identities, establish isolated team workspaces with configurable visibility, and invite collaborators with defined role boundaries."),
                ...sp(1),
                p("Within these environments, application architectures are compartmentalized into Projects and logical Modules. Every endpoint is captured as a rich structured record — covering HTTP methods, payload schemas in JSON or Form or XML format, token authorization schemes, custom headers, environment-specific base URLs, and detailed performance analytics. The subscription-tier system ensures commercial viability and prevents abuse."),
                ...sp(1),
                p("The result is a platform that simultaneously serves as a documentation repository, collaboration hub, environment manager, lightweight API analytics dashboard, and forensic audit system — addressing the full lifecycle of API management without requiring any third-party commercial dependencies."),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 3 — OBJECTIVES
                // ════════════════════════════════
                h1("3. Objectives"),
                ...sp(1),
                p("The objectives of the API Doc Platform are organized into primary technical objectives directly tied to identified pain points, and secondary strategic objectives that position the platform for long-term commercial viability and extensibility."),
                ...sp(1),

                h2("3.1 Primary Technical Objectives"),
                ...sp(1),
                numbered("Centralized Synchronization — Design a real-time collaborative platform where backend changes to endpoint mappings are immediately visible to all workspace members, eliminating the integration-latency caused by siloed documentation.", "nums"),
                numbered("Dynamic Environment Pivoting — Allow developers to define Projects with independent base_url (Production) and uat_url (UAT) fields, with a single project_mode toggle that instantly switches the active environment across all endpoint constructions in that project.", "nums"),
                numbered("Exhaustive Endpoint Modeling — Capture every technically relevant detail of an API endpoint: HTTP method, relative path, request type (JSON/Form/XML), query parameters, request body schema, success/error mock responses, associated headers, and authorization tokens.", "nums"),
                numbered("Performance Analytics Integration — Allocate native database columns (avg_response_time, success_rate, error_rate) on every API record, providing a lightweight analytics foundation that does not require external monitoring tools for basic health visibility.", "nums"),
                numbered("Robust Activity Logging — Implement an immutable ActivityLog framework (auth_users.ActivityLog) that captures every state-mutating action in the system, providing a forensic audit trail linking users to modifications with timestamps and IP addresses.", "nums"),
                numbered("SaaS Quota Governance — Implement Plan-tier-based subscription enforcement that validates every API and Project creation request against the user's active plan limits, hardcoding commercial viability and preventing database overflow from unrestricted usage.", "nums"),
                ...sp(1),

                h2("3.2 Secondary Strategic Objectives"),
                bullet("Achieve zero-friction adoption by mirroring the Workspace \u2192 Project \u2192 Module \u2192 API hierarchy to patterns developers already know from GitHub and similar tools"),
                bullet("Maintain strict multi-tenant data isolation ensuring no user can access another team's data without an explicit WorkspaceShare invitation"),
                bullet("Abstract the database layer completely through Django ORM so the system migrates from SQLite3 to PostgreSQL by changing a single settings.py configuration block"),
                bullet("Provide a foundation extensible toward Swagger/OpenAPI import, live mock servers, Celery-based synthetic monitoring, and CI/CD webhook integration in future phases"),
                bullet("Support passwordless OTP-based authentication reducing password fatigue for development teams who frequently rotate credentials"),
                ...sp(1),

                h2("3.3 Success Metrics"),
                tbl(
                    ["Objective", "Measurement Method", "Target Threshold"],
                    [
                        ["Documentation completeness", "% of team endpoints documented in platform", "100% within first sprint of adoption"],
                        ["Environment switch latency", "Time to toggle UAT \u2194 Production", "< 1 second UI response"],
                        ["Endpoint detail richness", "Average fields populated per API record", "12+ of 15 available fields"],
                        ["Audit coverage", "% of CRUD operations captured in ActivityLog", "100% — zero-miss logging"],
                        ["Quota enforcement accuracy", "False-positive / false-negative quota checks", "0% error rate"],
                        ["Onboarding acceleration", "Time for new dev to locate all project endpoints", "< 5 minutes with platform"],
                        ["Query performance", "P95 page load time for dashboard views", "< 150ms"],
                    ],
                    [2800, 3400, 3160]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 4 — HYPOTHESIS
                // ════════════════════════════════
                h1("4. Hypothesis"),
                ...sp(1),
                p("The central hypothesis of the API Doc Platform is that integration failures, debugging overhead, and onboarding friction in software teams are primarily caused by documentation gaps — not by technical complexity. If a platform can make maintaining accurate API documentation as natural and low-friction as writing the code itself, the downstream quality improvements will be measurable and significant."),
                ...sp(1),

                h2("4.1 Primary Hypothesis Statements"),
                ...sp(1),
                callout("\uD83D\uDCA1", "Hypothesis H1 — Integration Error Reduction", "By providing a single authoritative source of truth for API contracts that frontend and backend teams share in real-time, inter-team integration errors will be reduced by up to 40% within the first quarter of platform adoption.", C.light, C.primary),
                ...sp(1),
                callout("\uD83D\uDCA1", "Hypothesis H2 — Onboarding Acceleration", "New developers who can immediately browse a complete visual map of all project endpoints will reach productive integration capability within 1 working day, compared to the industry average of 3-5 days without documented API maps.", C.light, C.primary),
                ...sp(1),
                callout("\uD83D\uDCA1", "Hypothesis H3 — Regression Reduction", "Explicitly defining expected request bodies, allowed methods, and mock response shapes for every endpoint will reduce regression failures during UAT-to-Production migrations by providing a verifiable contract that QA can test against mechanically.", C.light, C.primary),
                ...sp(1),
                callout("\uD83D\uDCA1", "Hypothesis H4 — Debugging Acceleration", "When a production API begins returning unexpected responses, developers with access to the documented expected schema can isolate whether the issue is a frontend misuse or a backend regression in minutes rather than hours.", C.light, C.primary),
                ...sp(1),

                h2("4.2 Theoretical Foundation"),
                p("These hypotheses are grounded in established software engineering theory. Conway's Law (1967) states that system architectures mirror the communication structures of the organizations that build them. Poor API documentation is, at its core, a communication failure — and improving the communication substrate directly improves system quality."),
                ...sp(1),
                p("The Agile principle of continuous documentation (treating documentation as a first-class deliverable alongside working software) supports the platform's approach of embedding schema definition into the development workflow rather than treating it as a post-release activity."),
                ...sp(1),
                p("Additionally, research from the DevOps State of the Industry reports consistently demonstrates that teams practicing API-first development — where contracts are defined before implementation begins — ship features faster and with fewer integration defects than teams who define APIs implicitly through implementation. The API Doc Platform provides the tooling infrastructure necessary to practice API-first development at scale."),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 5 — METHODOLOGY
                // ════════════════════════════════
                h1("5. Methodology / Project Plan"),
                ...sp(1),
                p("The API Doc Platform was developed following an Agile Scrum methodology with two-week sprint cycles. The development was structured across five sequential phases, each targeting a specific architectural layer of the application. This phase-based approach ensured that foundational infrastructure was rock-solid before business logic and UI layers were built on top of it."),
                ...sp(1),

                h2("5.1 Development Methodology: Agile Scrum"),
                tbl(
                    ["Ceremony", "Frequency", "Purpose"],
                    [
                        ["Sprint Planning", "Start of each 2-week sprint", "Decompose epics into user stories, estimate effort, assign tasks"],
                        ["Daily Standup", "Daily (15 min)", "Sync on progress, surface blockers, coordinate cross-domain work"],
                        ["Sprint Review", "End of sprint", "Demo working software, collect stakeholder feedback"],
                        ["Sprint Retrospective", "End of sprint", "Evaluate process, identify improvements for next sprint"],
                        ["Backlog Refinement", "Mid-sprint", "Groom and prioritize upcoming stories for next sprint planning"],
                    ],
                    [2400, 2000, 4960]
                ),
                ...sp(1),

                h2("5.2 Phase-by-Phase Development Plan"),
                ...sp(1),

                h3("Phase 1 — Domain Architecture & Setup (Sprint 1)"),
                p("The foundational phase established the monolithic Django project structure and defined the five internal application domains. Key deliverables included:"),
                bullet("Created Django project with five registered apps: auth_users, work_space, projects, apis, email_service"),
                bullet("Configured python-decouple for environment variable isolation across local, staging, and production environments"),
                bullet("Established the Git repository with branch protection rules and initial .gitignore for Django projects"),
                bullet("Configured SQLite3 for local development with Django ORM migrations pipeline"),
                bullet("Defined coding standards: PEP-8 compliance, docstring requirements, Django best practices guide"),
                ...sp(1),

                h3("Phase 2 — Identity & Access Management (Sprint 2)"),
                p("Deployed the complete authentication layer using a custom AbstractUser model with OTP-based flows:"),
                bullet("Custom User model extending AbstractUser with phone_number, dob, bio, isEmailVerified fields"),
                bullet("RegisterOTP model — generates and stores time-limited 6-digit numeric verification codes tied to registration attempts"),
                bullet("LoginOTP model — implements passwordless login via email-delivered OTP tokens"),
                bullet("Email service integration with SMTP relay for OTP and invitation delivery"),
                bullet("Session management with configurable expiry and cryptographic signing via Django SECRET_KEY"),
                ...sp(1),

                h3("Phase 3 — Core Business Logic Construction (Sprints 3-5)"),
                p("The architectural heavyweight of the project. Implemented the full CRUD hierarchy:"),
                bullet("WorkSpace and WorkspaceShare models with invitation state machine (Pending \u2192 Accepted / Rejected)"),
                bullet("Project model with dual environment URL fields and project_mode toggle"),
                bullet("Module model as the sub-categorization layer within projects"),
                bullet("API model with all 15+ metadata fields, auto-slug generation, and Many-to-Many Header/APIToken bindings"),
                bullet("Subscription and Plan models with quota enforcement middleware integrated into all creation views"),
                bullet("ActivityLog signal handlers capturing every state-mutating operation automatically"),
                ...sp(1),

                h3("Phase 4 — UI/UX Orchestration (Sprints 6-7)"),
                p("Built the complete frontend layer using Django Templates with custom HTML5/CSS3:"),
                bullet("Hierarchical dashboard with collapsible workspace \u2192 project \u2192 module \u2192 API navigation sidebar"),
                bullet("Multi-field API creation form with live JSON validation for body and response fields"),
                bullet("Responsive endpoint detail pages rendering JSON schemas in monospace code blocks"),
                bullet("Workspace management UI with invitation send/accept/reject workflows"),
                bullet("Project environment toggle with visual indicator for active mode (UAT or Production)"),
                ...sp(1),

                h3("Phase 5 — System Hardening & Metrics Integration (Sprint 8)"),
                p("Final hardening, validation, and production readiness:"),
                bullet("Subscription validation blocks integrated at all API and Project creation endpoints"),
                bullet("Form-level and model-level validation preventing malformed JSON schema submissions"),
                bullet("Django QuerySet security audit ensuring zero cross-tenant data leakage"),
                bullet("Performance optimization: select_related and prefetch_related added to all list views"),
                bullet("Manual UAT testing across all user flows, session edge cases, and cascade deletion scenarios"),
                ...sp(1),

                h2("5.3 Project Timeline Summary"),
                tbl(
                    ["Phase", "Sprints", "Duration", "Status"],
                    [
                        ["Phase 1: Architecture", "Sprint 1", "2 weeks", "Completed"],
                        ["Phase 2: Identity & Auth", "Sprint 2", "2 weeks", "Completed"],
                        ["Phase 3: Core Business Logic", "Sprints 3-5", "6 weeks", "Completed"],
                        ["Phase 4: UI/UX", "Sprints 6-7", "4 weeks", "Completed"],
                        ["Phase 5: Hardening", "Sprint 8", "2 weeks", "Completed"],
                        ["Total Duration", "8 Sprints", "16 weeks", "Delivered"],
                    ],
                    [2800, 1800, 2000, 2760]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 6 — FEASIBILITY STUDY
                // ════════════════════════════════
                h1("6. Feasibility Study"),
                ...sp(1),
                p("Before committing to full development, a structured feasibility study was conducted across three dimensions: Technical, Operational, and Economic. The study confirmed strong viability across all three areas with no blocking risks identified."),
                ...sp(1),

                h2("6.1 Technical Feasibility"),
                p("Python 3.10+ with Django 5.2 is among the most battle-tested technology stacks for building SaaS web applications. Django's built-in ORM, authentication system, admin panel, CSRF/XSS protections, and migration framework eliminate the need for dozens of third-party libraries that would introduce maintenance risk."),
                ...sp(1),
                tbl(
                    ["Technical Risk", "Assessment", "Mitigation"],
                    [
                        ["Deeply nested ORM queries (API \u2192 Headers \u2192 Tokens)", "Moderate — potential N+1 query issues", "select_related / prefetch_related mandated at all list views"],
                        ["Many-to-Many relation integrity on API deletion", "Low — Django CASCADE handles this", "Tested via integration test suite"],
                        ["JSON field storage (body, responses)", "Low — Django JSONField natively handles this since Django 3.1+", "JSONField used on all JSON columns"],
                        ["OTP security and expiry", "Low — standard pattern", "Single-use enforcement + configurable TTL"],
                        ["Multi-tenant data isolation", "Moderate — requires careful QuerySet discipline", "Domain-level review of all views before Phase 5 merge"],
                        ["SQLite3 to PostgreSQL migration", "Very Low — ORM abstracts this completely", "Switching DATABASES in settings.py is sufficient"],
                    ],
                    [2500, 2800, 4060]
                ),
                ...sp(1),

                h2("6.2 Operational Feasibility"),
                p("The platform's data hierarchy (Workspace \u2192 Project \u2192 Module \u2192 API) directly mirrors the mental models software teams already use. GitHub users will immediately recognize the parallel: Organizations \u2192 Repositories \u2192 Folders \u2192 Files. This structural familiarity dramatically reduces the adoption barrier."),
                ...sp(1),
                p("The self-service invitation model (owners invite members via email; members accept or reject) mirrors familiar SaaS onboarding patterns from tools like Slack, Notion, and GitHub itself. No administrator intervention is required to onboard new team members, making the platform operationally lightweight."),
                ...sp(1),

                h2("6.3 Economic Feasibility"),
                p("The entire technology stack is open-source with no licensing costs. Infrastructure costs are predictable and low, scaling linearly with user count:"),
                ...sp(1),
                tbl(
                    ["Cost Item", "Technology", "Monthly Cost (Entry)", "Monthly Cost (Scale)"],
                    [
                        ["Compute", "AWS EC2 t3.small / DigitalOcean Droplet", "~$20-40", "~$80-160 (load-balanced)"],
                        ["Database", "SQLite3 (dev) / PostgreSQL RDS", "$0 (dev)", "~$25-50 (managed RDS)"],
                        ["Email (SMTP)", "Amazon SES / SendGrid Free Tier", "$0-5", "~$20-50 (volume)"],
                        ["Domain + SSL", "Namecheap + Let's Encrypt", "~$1.50/month", "~$1.50/month"],
                        ["Framework Licenses", "Python, Django, DRF (all OSS)", "$0", "$0"],
                        ["Total Estimated", "—", "~$22-47/month", "~$127-262/month"],
                    ],
                    [2200, 2800, 2200, 2160]
                ),
                ...sp(1),
                p("The subscription-tier revenue model (Basic vs. Premium plans) provides a clear path to commercial self-sufficiency. Even at modest pricing (e.g., $15/month Basic, $49/month Premium), the platform reaches break-even at fewer than 10 paying customers on entry-tier infrastructure."),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 7 — FUNCTIONAL REQUIREMENTS
                // ════════════════════════════════
                h1("7. Functional Requirements"),
                ...sp(1),
                p("Functional requirements define the specific system behaviors the platform must exhibit. Each requirement is mapped to its source use case and the domain application responsible for its implementation."),
                ...sp(1),

                h2("7.1 FR-01: User Registration & OTP Verification"),
                tbl(["Attribute", "Detail"], [
                    ["Requirement ID", "FR-01"], ["Priority", "Critical"], ["Domain", "auth_users"],
                    ["Description", "New users must be able to create accounts using email and phone. Account activation requires verification via a 6-digit OTP delivered to the registered email address."],
                    ["Trigger", "User submits registration form"],
                    ["Process", "System creates User record with isEmailVerified=False \u2192 generates RegisterOTP \u2192 dispatches OTP email \u2192 user submits OTP \u2192 system validates hash \u2192 sets isEmailVerified=True"],
                    ["Validation", "OTP must match, must not be expired (configurable TTL), must not have been previously used"],
                ], [2500, 6860]),
                ...sp(1),

                h2("7.2 FR-02: OTP-Based Login"),
                tbl(["Attribute", "Detail"], [
                    ["Requirement ID", "FR-02"], ["Priority", "Critical"], ["Domain", "auth_users"],
                    ["Description", "Returning users must be able to authenticate via a time-sensitive OTP sent to their registered email, enabling passwordless login."],
                    ["Process", "User enters email \u2192 system generates LoginOTP \u2192 dispatches OTP \u2192 user enters OTP \u2192 system validates \u2192 creates authenticated session cookie"],
                    ["Security", "OTP is single-use and expires after configurable window; replay attacks prevented by immediate invalidation on use"],
                ], [2500, 6860]),
                ...sp(1),

                h2("7.3 FR-03: Workspace Management"),
                tbl(["Attribute", "Detail"], [
                    ["Requirement ID", "FR-03"], ["Priority", "Critical"], ["Domain", "work_space"],
                    ["Description", "Authenticated users must be able to create Workspaces, configure visibility (Public/Private), and manage member access."],
                    ["Sub-requirements", "(a) Create workspace with name and visibility; (b) Send email invitations to registered users; (c) Invitation lifecycle: Pending \u2192 Accepted/Rejected; (d) Public workspaces discoverable by all users; (e) Private workspaces visible only to owner and accepted members"],
                ], [2500, 6860]),
                ...sp(1),

                h2("7.4 FR-04: Project & Environment Management"),
                tbl(["Attribute", "Detail"], [
                    ["Requirement ID", "FR-04"], ["Priority", "High"], ["Domain", "projects"],
                    ["Description", "Users must be able to create Projects within Workspaces, define dual environment URLs, and toggle the active environment."],
                    ["Fields", "project_name, base_url (Production), uat_url (UAT), project_mode (PRODUCTION/UAT)"],
                    ["Behaviour", "Toggling project_mode must immediately reflect in all endpoint URL constructions displayed in the dashboard"],
                    ["Cascade", "Deleting a Project must cascade-delete all child Modules and APIs via on_delete=models.CASCADE"],
                ], [2500, 6860]),
                ...sp(1),

                h2("7.5 FR-05: Comprehensive API Endpoint Modeling"),
                p("This is the most functionally rich requirement of the platform. Every API record must capture the following:"),
                ...sp(1),
                tbl(
                    ["Field Category", "Fields", "Data Type"],
                    [
                        ["Identity", "api_name, slug (auto-generated)", "CharField, SlugField"],
                        ["Routing", "endpoint (relative path), method (GET/POST/PUT/PATCH/DELETE/OPTIONS/TRACE)", "CharField"],
                        ["Payload", "request_type (JSON/FORM/XML), body (schema), query_parameters", "CharField, JSONField"],
                        ["Responses", "success_response (mock JSON), error_response (mock JSON), status_code", "JSONField, IntegerField"],
                        ["Auth & Headers", "headers (M2M \u2192 Header), tokens (M2M \u2192 APIToken)", "ManyToManyField"],
                        ["Analytics", "avg_response_time (ms), success_rate (%), error_rate (%)", "FloatField"],
                        ["Metadata", "module (FK), created_at, updated_at", "ForeignKey, DateTimeField"],
                    ],
                    [2200, 3800, 3360]
                ),
                ...sp(1),

                h2("7.6 FR-06: Reusable Header & Token Entities"),
                p("Header and APIToken records must be defined once and reused across multiple API records via Many-to-Many relationships. This prevents duplication of common authorization patterns (e.g., Bearer token headers shared across all endpoints in a Module) and ensures that updating a shared header definition propagates automatically to all APIs using it."),
                ...sp(1),
                tbl(["Model", "Fields", "Purpose"], [
                    ["Header", "key (e.g., Authorization), value (e.g., Bearer {token}), description", "HTTP request header definitions"],
                    ["APIToken", "token_type (Bearer/Basic/API-Key), token (value), is_active", "Authentication token definitions"],
                ], [2000, 4500, 2860]),
                ...sp(1),

                h2("7.7 FR-07: Subscription & Quota Enforcement"),
                p("Before any API or Project creation is processed, the system must validate the requesting user's Subscription against their Plan's configured limits. The enforcement flow is:"),
                ...sp(1),
                numbered("User submits API or Project creation request", "nums2"),
                numbered("System retrieves user's active Subscription record", "nums2"),
                numbered("System queries Plan.limit_apis or Plan.limit_projects for the linked plan", "nums2"),
                numbered("System counts existing APIs or Projects owned by the user", "nums2"),
                numbered("If count >= limit: reject request with HTTP 403 and informative paywall message", "nums2"),
                numbered("If count < limit: allow creation to proceed normally", "nums2"),
                ...sp(1),

                h2("7.8 FR-08: Immutable Activity Logging"),
                p("Every state-mutating action in the system must generate an ActivityLog entry. The logging must be automatic — triggered via Django signals — so that developers cannot accidentally omit it when implementing new features. Log entries must be non-deletable by regular users."),
                ...sp(1),
                tbl(
                    ["Action Event", "Triggering Operation", "Log Fields Captured"],
                    [
                        ["API_CREATED", "New API record saved", "user, action=API_CREATED, timestamp, IP, API name"],
                        ["API_UPDATED", "Existing API record modified", "user, action=API_UPDATED, changed fields, timestamp"],
                        ["API_DELETED", "API record deleted", "user, action=API_DELETED, API name, timestamp"],
                        ["WORKSPACE_CREATED", "New workspace saved", "user, workspace name, visibility, timestamp"],
                        ["WORKSPACE_INVITE_SENT", "WorkspaceShare created", "owner, invited user email, workspace, timestamp"],
                        ["INVITE_ACCEPTED", "WorkspaceShare status set to Accepted", "invited user, workspace, timestamp"],
                        ["PROJECT_CREATED", "New project saved", "user, project name, workspace, timestamp"],
                        ["LOGIN_SUCCESS", "LoginOTP validated", "user, IP address, timestamp"],
                        ["SUBSCRIPTION_UPGRADED", "Plan changed on Subscription", "user, old plan, new plan, timestamp"],
                    ],
                    [2600, 2800, 3960]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 8 — NON-FUNCTIONAL REQUIREMENTS
                // ════════════════════════════════
                h1("8. Non-Functional Requirements"),
                ...sp(1),

                h2("8.1 Security Requirements"),
                ...sp(1),
                h3("NFR-S1: Multi-Tenant Data Isolation"),
                p("QuerySet segregation must be enforced at the Django ORM level on every view that retrieves workspace, project, module, or API data. No view may perform a raw queryset like API.objects.all() — every retrieval must be scoped to the current user's accessible workspaces. This must be audited before every production deployment."),
                ...sp(1),
                codeBlock([
                    "# CORRECT — scoped to user's workspaces",
                    "def get_user_apis(user):",
                    "    workspaces = WorkSpace.objects.filter(",
                    "        Q(owner=user) | Q(workspaceshare__user=user,",
                    "          workspaceshare__status='ACCEPTED')",
                    "    )",
                    "    return API.objects.filter(",
                    "        module__project__workspace__in=workspaces",
                    "    ).select_related('module__project__workspace')",
                    "",
                    "# WRONG — never do this",
                    "# API.objects.all()  <-- exposes all tenants' data",
                ]),
                ...sp(1),

                h3("NFR-S2: OTP Security"),
                p("OTP values must be cryptographically random (not sequential), single-use (invalidated immediately on successful validation), time-limited (configurable TTL, recommended 10 minutes), and stored as hashed values — never in plaintext. Failed OTP attempts must be logged in the ActivityLog."),
                ...sp(1),

                h3("NFR-S3: Session Security"),
                p("Django sessions must be configured with secure cookie settings: SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SECURE=True (HTTPS only in production), SESSION_COOKIE_SAMESITE='Lax', and SESSION_EXPIRE_AT_BROWSER_CLOSE=False with an explicit SESSION_COOKIE_AGE of 86400 seconds (24 hours)."),
                ...sp(1),

                h2("8.2 Performance Requirements"),
                tbl(
                    ["Metric", "Target", "Measurement Method"],
                    [
                        ["Dashboard page load (P50)", "< 80ms server response", "Django debug toolbar / APM"],
                        ["Dashboard page load (P95)", "< 200ms server response", "Load testing with Locust"],
                        ["API list view with 100 endpoints", "< 150ms", "prefetch_related benchmark test"],
                        ["Database query count per request", "< 10 queries", "Django QueryCount middleware"],
                        ["OTP email delivery", "< 30 seconds end-to-end", "SMTP delivery confirmation logging"],
                        ["Concurrent users supported (entry tier)", "50 simultaneous users", "Gunicorn 4 workers + connection pooling"],
                    ],
                    [3000, 2800, 3560]
                ),
                ...sp(1),

                h2("8.3 Reliability & Availability"),
                bullet("The application must survive a Django application process crash and recover automatically via Gunicorn worker process management"),
                bullet("Database backups must be scheduled daily with 7-day retention in production PostgreSQL environments"),
                bullet("ActivityLog writes must be synchronous and guaranteed — a failed log write must roll back the triggering operation to maintain audit completeness"),
                bullet("All user-facing error conditions must produce meaningful HTTP status codes (400, 403, 404, 429, 500) with human-readable messages"),
                ...sp(1),

                h2("8.4 Maintainability Requirements"),
                bullet("All Django models must include __str__ representations for readable admin panel display"),
                bullet("All views must use Django's class-based views (CBVs) or function-based views with consistent permission mixins"),
                bullet("The email_service domain must remain a stateless utility with no model dependencies — all configuration via settings.py"),
                bullet("All database migrations must be reversible to support rollback scenarios without data loss"),
                bullet("Code coverage must be maintained above 80% across all domain applications via Django's test framework"),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 9 — SOFTWARE REQUIREMENTS
                // ════════════════════════════════
                h1("9. Software Requirements"),
                ...sp(1),

                h2("9.1 Backend Stack — Detailed Specifications"),
                tbl(
                    ["Package", "Version", "License", "Critical Role"],
                    [
                        ["Python", "3.10+", "PSF License", "Runtime environment — f-strings, match-case, type hints"],
                        ["Django", "5.2.x", "BSD-3", "ORM, URL routing, template engine, admin, security middleware"],
                        ["djangorestframework", "3.15+", "BSD-2", "API serializers, authentication, pagination, viewsets"],
                        ["python-decouple", "3.8+", "MIT", "Reads .env file for SECRET_KEY, DB URL, SMTP credentials"],
                        ["django-extensions", "3.x", "MIT", "Shell Plus, model diagrams, management command extensions"],
                        ["Pillow", "10.x", "HPND", "Profile image handling (future user avatar feature)"],
                        ["gunicorn", "21.x", "MIT", "Production WSGI server — multi-worker process management"],
                        ["psycopg2-binary", "2.9+", "LGPL", "PostgreSQL database adapter for production deployments"],
                        ["whitenoise", "6.x", "MIT", "Serves static files efficiently without a separate web server"],
                    ],
                    [2600, 1400, 1400, 3960]
                ),
                ...sp(1),

                h2("9.2 Django Settings Architecture"),
                p("The platform uses a split-settings pattern for environment management:"),
                ...sp(1),
                codeBlock([
                    "# config/settings.py — core configuration",
                    "from decouple import config",
                    "",
                    "SECRET_KEY = config('SECRET_KEY')",
                    "DEBUG = config('DEBUG', default=False, cast=bool)",
                    "",
                    "DATABASES = {",
                    "    'default': {",
                    "        'ENGINE': 'django.db.backends.sqlite3',   # dev",
                    "        # 'ENGINE': 'django.db.backends.postgresql',  # prod",
                    "        'NAME': config('DB_NAME', default=BASE_DIR / 'db.sqlite3'),",
                    "    }",
                    "}",
                    "",
                    "EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'",
                    "EMAIL_HOST = config('EMAIL_HOST')",
                    "EMAIL_PORT = config('EMAIL_PORT', cast=int)",
                    "EMAIL_USE_TLS = True",
                    "EMAIL_HOST_USER = config('EMAIL_HOST_USER')",
                    "EMAIL_HOST_PASSWORD = config('EMAIL_HOST_PASSWORD')",
                ]),
                ...sp(1),

                h2("9.3 Django Application Structure"),
                ...sp(1),
                codeBlock([
                    "api_doc_project/",
                    "\u251C\u2500\u2500 config/",
                    "\u2502   \u251C\u2500\u2500 settings.py",
                    "\u2502   \u251C\u2500\u2500 urls.py",
                    "\u2502   \u2514\u2500\u2500 wsgi.py",
                    "\u251C\u2500\u2500 auth_users/",
                    "\u2502   \u251C\u2500\u2500 models.py      # User, Plan, Subscription, OTPs, ActivityLog",
                    "\u2502   \u251C\u2500\u2500 views.py       # RegisterView, LoginView, OTPVerifyView",
                    "\u2502   \u251C\u2500\u2500 urls.py",
                    "\u2502   \u2514\u2500\u2500 tests.py",
                    "\u251C\u2500\u2500 work_space/",
                    "\u2502   \u251C\u2500\u2500 models.py      # WorkSpace, WorkspaceShare",
                    "\u2502   \u251C\u2500\u2500 views.py",
                    "\u2502   \u2514\u2500\u2500 urls.py",
                    "\u251C\u2500\u2500 projects/",
                    "\u2502   \u251C\u2500\u2500 models.py      # Project",
                    "\u2502   \u2514\u2500\u2500 views.py",
                    "\u251C\u2500\u2500 apis/",
                    "\u2502   \u251C\u2500\u2500 models.py      # Module, API, Header, APIToken",
                    "\u2502   \u2514\u2500\u2500 views.py",
                    "\u251C\u2500\u2500 email_service/",
                    "\u2502   \u2514\u2500\u2500 utils.py       # send_otp(), send_invitation()",
                    "\u251C\u2500\u2500 templates/",
                    "\u2502   \u251C\u2500\u2500 base.html",
                    "\u2502   \u251C\u2500\u2500 dashboard.html",
                    "\u2502   \u2514\u2500\u2500 api_detail.html",
                    "\u2514\u2500\u2500 static/",
                    "    \u251C\u2500\u2500 css/",
                    "    \u2514\u2500\u2500 js/",
                ]),
                ...sp(1),

                h2("9.4 Key Django Model Code Patterns"),
                h3("API Model — Auto-Slug & Save Override"),
                codeBlock([
                    "# apis/models.py",
                    "from django.db import models",
                    "from django.utils.text import slugify",
                    "",
                    "class API(models.Model):",
                    "    HTTP_METHODS = [('GET','GET'),('POST','POST'),('PUT','PUT'),",
                    "                    ('PATCH','PATCH'),('DELETE','DELETE'),",
                    "                    ('OPTIONS','OPTIONS'),('TRACE','TRACE')]",
                    "    REQUEST_TYPES = [('JSON','JSON'),('FORM','Form Data'),('XML','XML')]",
                    "",
                    "    api_name        = models.CharField(max_length=200)",
                    "    slug            = models.SlugField(max_length=250, unique=False)",
                    "    endpoint        = models.CharField(max_length=300)",
                    "    method          = models.CharField(max_length=10, choices=HTTP_METHODS)",
                    "    request_type    = models.CharField(max_length=10, choices=REQUEST_TYPES)",
                    "    body            = models.JSONField(null=True, blank=True)",
                    "    query_parameters= models.JSONField(null=True, blank=True)",
                    "    success_response= models.JSONField(null=True, blank=True)",
                    "    error_response  = models.JSONField(null=True, blank=True)",
                    "    avg_response_time = models.FloatField(default=0.0)",
                    "    success_rate    = models.FloatField(default=0.0)",
                    "    error_rate      = models.FloatField(default=0.0)",
                    "    module          = models.ForeignKey('Module', on_delete=models.CASCADE)",
                    "    headers         = models.ManyToManyField('Header', blank=True)",
                    "    tokens          = models.ManyToManyField('APIToken', blank=True)",
                    "    created_at      = models.DateTimeField(auto_now_add=True)",
                    "",
                    "    def save(self, *args, **kwargs):",
                    "        if not self.slug:",
                    "            self.slug = slugify(self.api_name)",
                    "        super().save(*args, **kwargs)",
                ]),
                ...sp(1),

                h3("ActivityLog — Signal-Based Auto Logging"),
                codeBlock([
                    "# auth_users/signals.py",
                    "from django.db.models.signals import post_save",
                    "from django.dispatch import receiver",
                    "from .models import ActivityLog",
                    "from apis.models import API",
                    "",
                    "@receiver(post_save, sender=API)",
                    "def log_api_created(sender, instance, created, **kwargs):",
                    "    if created:",
                    "        ActivityLog.objects.create(",
                    "            user=instance.module.project.workspace.owner,",
                    "            action='API_CREATED',",
                    "            description=f'API created: {instance.api_name}',",
                    "        )",
                ]),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 10 — HARDWARE REQUIREMENTS
                // ════════════════════════════════
                h1("10. Hardware Requirements"),
                ...sp(1),

                h2("10.1 Development Workstation"),
                tbl(
                    ["Component", "Minimum", "Recommended", "Notes"],
                    [
                        ["CPU", "4-core (Intel i5 / AMD Ryzen 5)", "8-core (Intel i7 / AMD Ryzen 7)", "Python is single-threaded; more cores help parallelism in dev tools"],
                        ["RAM", "8 GB", "16 GB", "Django dev server + DB + browser consumes ~4-6 GB"],
                        ["Storage", "20 GB SSD", "50 GB NVMe SSD", "SQLite3 + virtualenv + node_modules for frontend tooling"],
                        ["OS", "Windows 10 / Ubuntu 20.04 / macOS 12", "Ubuntu 22.04 LTS", "UNIX preferred for WSGI/ASGI native compatibility"],
                        ["Python", "3.10", "3.11+", "Match production Python version for environment parity"],
                        ["Network", "10 Mbps", "50 Mbps+", "Required for SMTP testing and package downloads"],
                    ],
                    [1600, 2400, 2400, 2960]
                ),
                ...sp(1),

                h2("10.2 Production Server Configurations"),
                tbl(
                    ["Tier", "vCPUs", "RAM", "Storage", "Target Load", "Provider Example"],
                    [
                        ["Tier 1 (Entry)", "2 vCPUs", "4 GB", "20-40 GB SSD", "< 50 concurrent users", "DigitalOcean Droplet $24/mo"],
                        ["Tier 2 (Growth)", "4 vCPUs", "8 GB", "80 GB SSD", "50-200 concurrent users", "AWS EC2 t3.large ~$60/mo"],
                        ["Tier 3 (Scale)", "8 vCPUs", "16 GB", "200 GB SSD", "200-1000 concurrent users", "AWS EC2 c5.2xlarge ~$180/mo"],
                        ["Tier 4 (Enterprise)", "Auto-scaling cluster", "32+ GB", "RDS multi-AZ", "1000+ concurrent users", "AWS ECS / EKS managed"],
                    ],
                    [1600, 1200, 900, 1400, 2400, 2860]
                ),
                ...sp(1),

                h2("10.3 Gunicorn Worker Configuration"),
                p("For production deployments, Gunicorn worker count should follow the formula: (2 x num_cores) + 1. For a Tier 1 2-vCPU server, this yields 5 workers. Each worker handles one synchronous Django request at a time:"),
                codeBlock([
                    "# gunicorn.conf.py",
                    "bind = '0.0.0.0:8000'",
                    "workers = 5                    # (2 * 2 cores) + 1",
                    "worker_class = 'sync'",
                    "worker_connections = 1000",
                    "timeout = 30",
                    "keepalive = 5",
                    "max_requests = 1000",
                    "max_requests_jitter = 100",
                    "loglevel = 'info'",
                    "accesslog = '/var/log/gunicorn/access.log'",
                    "errorlog  = '/var/log/gunicorn/error.log'",
                ]),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 11 — DFD
                // ════════════════════════════════
                h1("11. Data Flow Diagram (DFD)"),
                ...sp(1),
                p("The Data Flow Diagrams illustrate how data moves through the system at multiple levels of abstraction — from the high-level context view down to individual process-level flows for the most critical platform operations."),
                ...sp(1),

                h2("11.1 Level 0 — Context Diagram"),
                p("At the context level, the API Doc Platform is a single system with one primary external entity: the User Client (browser). All data flows originate from or terminate at the user. The platform boundary encompasses all five application domains."),
                ...sp(1),
                tbl(
                    ["External Entity", "Data Flows In", "Data Flows Out"],
                    [
                        ["User (Browser)", "Credentials, OTP codes, workspace/project/API form data, environment toggle commands", "Session cookies, dashboard HTML, API schema JSON, analytics data, error messages"],
                        ["SMTP Mail Server", "None (outbound only)", "OTP emails, workspace invitation emails, notification emails"],
                        ["Relational Database", "User records, API schemas, activity logs, subscription data", "Queried records returned to application views"],
                    ],
                    [2200, 3500, 3660]
                ),
                ...sp(1),

                h2("11.2 Level 1 — System Process Decomposition"),
                tbl(
                    ["Process ID", "Process Name", "Input Data Flows", "Output Data Flows", "Data Store"],
                    [
                        ["P1", "Identity Engine", "Registration form, OTP submission, login request", "Session cookie, verified status, error messages", "auth_users_user, RegisterOTP, LoginOTP"],
                        ["P2", "Subscription Validator", "Creation request + user ID", "Allow signal or Deny with error", "auth_users_subscription, auth_users_plan"],
                        ["P3", "Workspace Engine", "Workspace form, invite request, accept/reject signal", "Workspace record, invitation status update", "work_space_workspace, workspaceshare"],
                        ["P4", "Project Engine", "Project form, environment toggle", "Project record, active mode update", "projects_project"],
                        ["P5", "Module Engine", "Module creation form", "Module record", "apis_module"],
                        ["P6", "API Engine", "API form with all fields, header/token selections", "API record with full schema, M2M bindings", "apis_api, apis_header, apis_apitoken"],
                        ["P7", "Auditing Engine", "Any state-mutation event signal", "Immutable activity log entry", "auth_users_activitylog"],
                        ["P8", "Email Service", "OTP values, invitation details", "Outbound SMTP email messages", "None (stateless)"],
                    ],
                    [600, 1600, 2200, 2200, 2760]
                ),
                ...sp(1),

                h2("11.3 Level 2 — API Creation Data Flow (Detailed)"),
                p("The most complex data flow in the system is the API creation process, which involves quota validation, M2M binding, and audit logging:"),
                ...sp(1),
                numbered("Browser submits POST request to /apis/create/ with full API form payload", "nums3"),
                numbered("Django authentication middleware validates session cookie — redirects to login if expired", "nums3"),
                numbered("View function invokes Subscription Validator: counts user's existing APIs vs. Plan.limit_apis", "nums3"),
                numbered("If quota exceeded: returns HTTP 403 with paywall message — no database write occurs", "nums3"),
                numbered("If quota available: Django form validation runs on all submitted fields", "nums3"),
                numbered("If form valid: API object instantiated, save() called — triggers auto-slug generation", "nums3"),
                numbered("Post-save signal fires: ActivityLog entry created with action=API_CREATED", "nums3"),
                numbered("M2M assignments processed: selected Header and APIToken records linked to new API", "nums3"),
                numbered("View returns redirect to API detail page — browser renders updated dashboard", "nums3"),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 12 — ER DIAGRAM
                // ════════════════════════════════
                h1("12. Entity-Relationship (ER) Diagram"),
                ...sp(1),
                p("The Entity-Relationship diagram defines the complete physical data model of the platform. All entities, attributes, primary keys, foreign keys, and relationship cardinalities are specified below."),
                ...sp(1),

                h2("12.1 Entity Catalogue"),
                tbl(
                    ["Entity", "Table Name", "PK", "Total Columns", "Domain App"],
                    [
                        ["User", "auth_users_user", "id (int, auto)", "10", "auth_users"],
                        ["Plan", "auth_users_plan", "id (int, auto)", "5", "auth_users"],
                        ["Subscription", "auth_users_subscription", "id (int, auto)", "5", "auth_users"],
                        ["RegisterOTP", "auth_users_registerotp", "id (int, auto)", "4", "auth_users"],
                        ["LoginOTP", "auth_users_loginotp", "id (int, auto)", "4", "auth_users"],
                        ["ActivityLog", "auth_users_activitylog", "id (int, auto)", "6", "auth_users"],
                        ["WorkSpace", "work_space_workspace", "id (int, auto)", "5", "work_space"],
                        ["WorkspaceShare", "work_space_workspaceshare", "id (int, auto)", "5", "work_space"],
                        ["Project", "projects_project", "id (int, auto)", "6", "projects"],
                        ["Module", "apis_module", "id (int, auto)", "4", "apis"],
                        ["API", "apis_api", "id (int, auto)", "15", "apis"],
                        ["Header", "apis_header", "id (int, auto)", "3", "apis"],
                        ["APIToken", "apis_apitoken", "id (int, auto)", "4", "apis"],
                        ["API_Header (M2M)", "apis_api_headers", "api_id + header_id", "2", "apis (auto)"],
                        ["API_Token (M2M)", "apis_api_tokens", "api_id + apitoken_id", "2", "apis (auto)"],
                    ],
                    [2000, 2600, 2000, 1500, 1260]
                ),
                ...sp(1),

                h2("12.2 Full Relationship Map"),
                tbl(
                    ["From Entity", "Relationship", "To Entity", "Cardinality", "On Delete Behaviour"],
                    [
                        ["User", "owns", "WorkSpace", "1 \u2192 N", "CASCADE (deletes workspaces on user delete)"],
                        ["User", "holds", "Subscription", "1 \u2192 1", "CASCADE"],
                        ["Subscription", "references", "Plan", "N \u2192 1", "PROTECT (plan cannot be deleted if subscriptions exist)"],
                        ["User", "triggers", "ActivityLog", "1 \u2192 N", "SET_NULL (logs preserved if user deleted)"],
                        ["User", "creates OTP", "RegisterOTP / LoginOTP", "1 \u2192 N", "CASCADE"],
                        ["WorkSpace", "contains", "Project", "1 \u2192 N", "CASCADE"],
                        ["WorkSpace", "shared with", "User (via WorkspaceShare)", "M \u2192 N", "CASCADE"],
                        ["Project", "segmented into", "Module", "1 \u2192 N", "CASCADE"],
                        ["Module", "aggregates", "API", "1 \u2192 N", "CASCADE"],
                        ["API", "uses (M2M)", "Header", "M \u2192 N", "No cascade — shared entity"],
                        ["API", "secured by (M2M)", "APIToken", "M \u2192 N", "No cascade — shared entity"],
                    ],
                    [1800, 1600, 2200, 1400, 3360]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 13 — USE CASE DIAGRAM
                // ════════════════════════════════
                h1("13. Use Case Diagram"),
                ...sp(1),

                h2("13.1 System Actors"),
                tbl(
                    ["Actor", "Type", "Description"],
                    [
                        ["Anonymous User", "External", "Unauthenticated visitor — can only access registration and public workspace discovery"],
                        ["Standard Developer", "External, Primary", "Authenticated team member invited to one or more workspaces"],
                        ["Organization Owner", "External, Primary", "Workspace creator with full administrative rights over their workspaces"],
                        ["System Administrator", "Internal", "Platform-level superuser with Django admin access to all data"],
                        ["Email SMTP Server", "External System", "Third-party mail relay receiving outbound OTP and invitation emails"],
                    ],
                    [2400, 1800, 5160]
                ),
                ...sp(1),

                h2("13.2 Full Use Case Matrix"),
                tbl(
                    ["Use Case", "Anonymous", "Developer", "Owner", "Admin"],
                    [
                        ["Register Account", "Yes", "-", "-", "Yes"],
                        ["Verify Email via OTP", "Yes", "-", "-", "Yes"],
                        ["Login via OTP", "-", "Yes", "Yes", "Yes"],
                        ["Create Workspace", "-", "-", "Yes", "Yes"],
                        ["Configure Workspace Visibility", "-", "-", "Yes", "Yes"],
                        ["Send Workspace Invitation", "-", "-", "Yes", "Yes"],
                        ["Accept / Reject Invitation", "-", "Yes", "-", "Yes"],
                        ["Browse Public Workspaces", "Yes", "Yes", "Yes", "Yes"],
                        ["Create Project", "-", "-", "Yes", "Yes"],
                        ["Toggle UAT / Production Mode", "-", "-", "Yes", "Yes"],
                        ["Create Module", "-", "-", "Yes", "Yes"],
                        ["Create / Edit API", "-", "-", "Yes", "Yes"],
                        ["Define Headers & Tokens", "-", "-", "Yes", "Yes"],
                        ["View API Schema", "-", "Yes", "Yes", "Yes"],
                        ["Inspect Mock Responses", "-", "Yes", "Yes", "Yes"],
                        ["View Analytics Metrics", "-", "Yes", "Yes", "Yes"],
                        ["Upgrade Subscription Plan", "-", "-", "Yes", "Yes"],
                        ["View Activity Logs", "-", "-", "Yes", "Yes"],
                        ["Manage All Users / Data", "-", "-", "-", "Yes"],
                    ],
                    [3800, 1400, 1400, 1200, 1560]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 14 — CLASS DIAGRAM
                // ════════════════════════════════
                h1("14. Class Diagram"),
                ...sp(1),
                p("The class diagram details all Django Model classes across the five application domains, their full attribute sets with data types, methods, and inter-class relationships representing the Python object hierarchy underpinning the platform."),
                ...sp(1),

                h2("14.1 auth_users Domain Classes"),
                ...sp(1),
                h3("Class: User (extends AbstractUser)"),
                defTable([
                    ["Attribute", "phone_number: CharField(max_length=15, unique=True)"],
                    ["Attribute", "dob: DateField(null=True, blank=True)"],
                    ["Attribute", "bio: TextField(null=True, blank=True)"],
                    ["Attribute", "isEmailVerified: BooleanField(default=False)"],
                    ["Attribute", "created_at: DateTimeField(auto_now_add=True)"],
                    ["Inherited", "username, email, first_name, last_name, is_active, is_staff (from AbstractUser)"],
                    ["Method", "create_user(email, phone, password, **extra) \u2192 User"],
                    ["Method", "__str__() \u2192 str: returns email"],
                    ["Meta", "USERNAME_FIELD = 'email'; REQUIRED_FIELDS = ['phone_number']"],
                ]),
                ...sp(1),
                h3("Class: Plan"),
                defTable([
                    ["Attribute", "plan_name: CharField(max_length=50) — e.g., Basic, Premium"],
                    ["Attribute", "limit_apis: IntegerField() — max APIs under this plan"],
                    ["Attribute", "limit_projects: IntegerField() — max Projects under this plan"],
                    ["Attribute", "price: DecimalField(max_digits=10, decimal_places=2)"],
                    ["Attribute", "description: TextField(null=True)"],
                ]),
                ...sp(1),
                h3("Class: Subscription"),
                defTable([
                    ["Attribute", "user: OneToOneField(User, on_delete=CASCADE)"],
                    ["Attribute", "plan: ForeignKey(Plan, on_delete=PROTECT)"],
                    ["Attribute", "expiry: DateField()"],
                    ["Attribute", "status: CharField(choices=[ACTIVE, CANCELLED, EXPIRED])"],
                    ["Method", "is_active() \u2192 bool: returns status == ACTIVE and expiry >= today"],
                    ["Method", "apis_remaining() \u2192 int: plan.limit_apis \u2212 user's current API count"],
                ]),
                ...sp(1),

                h2("14.2 work_space Domain Classes"),
                ...sp(1),
                h3("Class: WorkSpace"),
                defTable([
                    ["Attribute", "name: CharField(max_length=100, unique=True)"],
                    ["Attribute", "visibility: CharField(choices=[PUBLIC, PRIVATE], default=PUBLIC)"],
                    ["Attribute", "owner: ForeignKey(User, on_delete=CASCADE, related_name='workspaces')"],
                    ["Attribute", "created_at: DateTimeField(auto_now_add=True)"],
                    ["Method", "get_members() \u2192 QuerySet[User]: accepted WorkspaceShare users"],
                    ["Method", "is_accessible_by(user) \u2192 bool"],
                ]),
                ...sp(1),
                h3("Class: WorkspaceShare"),
                defTable([
                    ["Attribute", "workspace: ForeignKey(WorkSpace, on_delete=CASCADE)"],
                    ["Attribute", "user: ForeignKey(User, on_delete=CASCADE)"],
                    ["Attribute", "status: CharField(choices=[PENDING, ACCEPTED, REJECTED])"],
                    ["Attribute", "invited_at: DateTimeField(auto_now_add=True)"],
                    ["Attribute", "responded_at: DateTimeField(null=True)"],
                    ["Constraint", "UniqueConstraint on (workspace, user) — one invite per user per workspace"],
                ]),
                ...sp(1),

                h2("14.3 projects Domain Classes"),
                ...sp(1),
                h3("Class: Project"),
                defTable([
                    ["Attribute", "project_name: CharField(max_length=150)"],
                    ["Attribute", "base_url: URLField() — Production base URL"],
                    ["Attribute", "uat_url: URLField(null=True, blank=True) — UAT base URL"],
                    ["Attribute", "project_mode: CharField(choices=[PRODUCTION, UAT], default=PRODUCTION)"],
                    ["Attribute", "workspace: ForeignKey(WorkSpace, on_delete=CASCADE)"],
                    ["Attribute", "created_at: DateTimeField(auto_now_add=True)"],
                    ["Method", "get_active_url() \u2192 str: returns base_url or uat_url based on project_mode"],
                ]),
                ...sp(1),

                h2("14.4 apis Domain Classes"),
                ...sp(1),
                h3("Class: Module"),
                defTable([
                    ["Attribute", "module_name: CharField(max_length=150)"],
                    ["Attribute", "description: TextField(null=True, blank=True)"],
                    ["Attribute", "project: ForeignKey(Project, on_delete=CASCADE)"],
                    ["Attribute", "created_at: DateTimeField(auto_now_add=True)"],
                ]),
                ...sp(1),
                h3("Class: Header"),
                defTable([
                    ["Attribute", "key: CharField(max_length=100) — e.g., Authorization, Content-Type"],
                    ["Attribute", "value: CharField(max_length=500) — e.g., Bearer {token}"],
                    ["Attribute", "description: TextField(null=True)"],
                    ["Note", "Shared entity — not owned by a single API; changes propagate to all linked APIs"],
                ]),
                ...sp(1),
                h3("Class: APIToken"),
                defTable([
                    ["Attribute", "token_type: CharField(choices=[BEARER, BASIC, API_KEY, CUSTOM])"],
                    ["Attribute", "token: CharField(max_length=500) — the token value or template"],
                    ["Attribute", "is_active: BooleanField(default=True)"],
                    ["Attribute", "description: TextField(null=True)"],
                ]),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 15 — DATABASE TABLES
                // ════════════════════════════════
                h1("15. Database Tables & Architecture"),
                ...sp(1),
                p("This chapter documents every physical database table created and managed by the Django ORM, including column-level data types, constraints, default values, indexes, and the rationale behind key design decisions."),
                ...sp(1),

                h2("15.1 Table: auth_users_user"),
                tbl(
                    ["Column", "Type", "Null", "Default", "Index", "Notes"],
                    [
                        ["id", "INTEGER", "No", "AUTO_INCREMENT", "PK", "Django auto-primary key"],
                        ["password", "VARCHAR(128)", "No", "—", "—", "PBKDF2 hash via AbstractUser"],
                        ["username", "VARCHAR(150)", "No", "—", "UNIQUE", "Required by AbstractUser"],
                        ["email", "VARCHAR(254)", "No", "—", "UNIQUE", "Used as USERNAME_FIELD"],
                        ["first_name", "VARCHAR(150)", "Yes", "''", "—", "Optional profile field"],
                        ["last_name", "VARCHAR(150)", "Yes", "''", "—", "Optional profile field"],
                        ["phone_number", "VARCHAR(15)", "No", "—", "UNIQUE", "Custom field — required"],
                        ["dob", "DATE", "Yes", "NULL", "—", "Date of birth"],
                        ["bio", "TEXT", "Yes", "NULL", "—", "User biography"],
                        ["isEmailVerified", "BOOLEAN", "No", "FALSE", "—", "Set True after OTP verification"],
                        ["is_active", "BOOLEAN", "No", "TRUE", "—", "Inherited — account enabled/disabled"],
                        ["is_staff", "BOOLEAN", "No", "FALSE", "—", "Admin panel access flag"],
                        ["created_at", "DATETIME", "No", "NOW()", "—", "Account creation timestamp"],
                    ],
                    [2000, 1400, 700, 1400, 1200, 2660]
                ),
                ...sp(1),

                h2("15.2 Table: auth_users_plan"),
                tbl(
                    ["Column", "Type", "Null", "Default", "Notes"],
                    [
                        ["id", "INTEGER", "No", "AUTO_INCREMENT", "PK"],
                        ["plan_name", "VARCHAR(50)", "No", "—", "e.g., Basic, Premium, Enterprise"],
                        ["limit_apis", "INTEGER", "No", "—", "Maximum API records allowed under this plan"],
                        ["limit_projects", "INTEGER", "No", "—", "Maximum Project records allowed"],
                        ["price", "DECIMAL(10,2)", "No", "0.00", "Monthly subscription price in USD"],
                        ["description", "TEXT", "Yes", "NULL", "Marketing copy for plan tier"],
                    ],
                    [2000, 1400, 700, 1800, 3460]
                ),
                ...sp(1),

                h2("15.3 Table: auth_users_subscription"),
                tbl(
                    ["Column", "Type", "Null", "FK References", "Notes"],
                    [
                        ["id", "INTEGER", "No", "—", "PK"],
                        ["user_id", "INTEGER", "No", "auth_users_user(id) CASCADE", "One subscription per user"],
                        ["plan_id", "INTEGER", "No", "auth_users_plan(id) PROTECT", "Cannot delete plan with active subscriptions"],
                        ["expiry", "DATE", "No", "—", "Subscription expiry date — checked on every quota validation"],
                        ["status", "VARCHAR(20)", "No", "—", "Enum: ACTIVE, CANCELLED, EXPIRED"],
                        ["created_at", "DATETIME", "No", "—", "Subscription start date"],
                    ],
                    [2000, 1400, 700, 2800, 2460]
                ),
                ...sp(1),

                h2("15.4 Table: auth_users_registerotp / auth_users_loginotp"),
                tbl(
                    ["Column", "Type", "Notes"],
                    [
                        ["id", "INTEGER", "PK"],
                        ["user_id", "INTEGER FK", "References auth_users_user — CASCADE on user delete"],
                        ["otp", "VARCHAR(6)", "6-digit numeric OTP — stored as hash in production"],
                        ["created_at", "DATETIME", "Auto-set on creation — used with TTL to determine expiry"],
                        ["is_used", "BOOLEAN", "Set True immediately on first successful validation — prevents replay attacks"],
                    ],
                    [2200, 1600, 5560]
                ),
                ...sp(1),

                h2("15.5 Table: auth_users_activitylog"),
                tbl(
                    ["Column", "Type", "Notes"],
                    [
                        ["id", "INTEGER", "PK — auto-increment, immutable"],
                        ["user_id", "INTEGER FK", "References auth_users_user — SET_NULL on user delete to preserve log history"],
                        ["action", "VARCHAR(100)", "Enum constant: API_CREATED, API_UPDATED, WORKSPACE_CREATED, LOGIN_SUCCESS, etc."],
                        ["description", "TEXT", "Human-readable detailed description of the action"],
                        ["ip_address", "GenericIPAddressField", "Client IP address captured from request META"],
                        ["timestamp", "DATETIME", "Auto-set — cannot be modified after creation"],
                    ],
                    [2200, 1600, 5560]
                ),
                ...sp(1),

                h2("15.6 Table: work_space_workspace"),
                tbl(
                    ["Column", "Type", "Constraint", "Notes"],
                    [
                        ["id", "INTEGER", "PK", "Auto-increment"],
                        ["name", "VARCHAR(100)", "NOT NULL, UNIQUE", "Workspace display name"],
                        ["visibility", "VARCHAR(10)", "NOT NULL, DEFAULT 'PUBLIC'", "Enum: PUBLIC, PRIVATE"],
                        ["owner_id", "INTEGER FK", "NOT NULL, CASCADE", "Workspace owner — deleting user deletes workspace"],
                        ["created_at", "DATETIME", "NOT NULL, AUTO", "Creation timestamp"],
                    ],
                    [2200, 1600, 2200, 3360]
                ),
                ...sp(1),

                h2("15.7 Table: work_space_workspaceshare"),
                tbl(
                    ["Column", "Type", "Constraint", "Notes"],
                    [
                        ["id", "INTEGER", "PK", "Auto-increment"],
                        ["workspace_id", "INTEGER FK", "NOT NULL, CASCADE", "Target workspace"],
                        ["user_id", "INTEGER FK", "NOT NULL, CASCADE", "Invited user"],
                        ["status", "VARCHAR(10)", "NOT NULL, DEFAULT 'PENDING'", "Enum: PENDING, ACCEPTED, REJECTED"],
                        ["invited_at", "DATETIME", "NOT NULL, AUTO", "Invitation creation timestamp"],
                        ["responded_at", "DATETIME", "NULLABLE", "Timestamp of acceptance or rejection"],
                    ],
                    [2200, 1600, 2200, 3360]
                ),
                ...sp(1),

                h2("15.8 Table: projects_project"),
                tbl(
                    ["Column", "Type", "Constraint", "Notes"],
                    [
                        ["id", "INTEGER", "PK", "Auto-increment"],
                        ["project_name", "VARCHAR(150)", "NOT NULL", "Project display name"],
                        ["base_url", "URLField(200)", "NOT NULL", "Production base URL — validated as valid URL format"],
                        ["uat_url", "URLField(200)", "NULLABLE", "UAT base URL — optional if project is production-only"],
                        ["project_mode", "VARCHAR(20)", "DEFAULT 'PRODUCTION'", "Active environment — toggled via dashboard UI"],
                        ["workspace_id", "INTEGER FK", "NOT NULL, CASCADE", "Parent workspace"],
                        ["created_at", "DATETIME", "AUTO", "Creation timestamp"],
                    ],
                    [2200, 1600, 2200, 3360]
                ),
                ...sp(1),

                h2("15.9 Table: apis_module"),
                tbl(
                    ["Column", "Type", "Notes"],
                    [
                        ["id", "INTEGER", "PK"],
                        ["module_name", "VARCHAR(150)", "Domain grouping name — e.g., Authentication, Payments, User Management"],
                        ["description", "TEXT (NULLABLE)", "Explains the module's scope and responsibilities"],
                        ["project_id", "INTEGER FK", "References projects_project — CASCADE"],
                        ["created_at", "DATETIME", "Auto-set on creation"],
                    ],
                    [2200, 1600, 5560]
                ),
                ...sp(1),

                h2("15.10 Table: apis_api (Core Table)"),
                tbl(
                    ["Column", "Type", "Null", "Default", "Notes"],
                    [
                        ["id", "INTEGER", "No", "AUTO", "PK"],
                        ["api_name", "VARCHAR(200)", "No", "—", "Human-readable endpoint name"],
                        ["slug", "SlugField(250)", "No", "Auto-generated", "URL-safe identifier from api_name"],
                        ["endpoint", "VARCHAR(300)", "No", "—", "Relative path, e.g. /users/{id}/profile/"],
                        ["method", "VARCHAR(10)", "No", "—", "HTTP verb from defined choices"],
                        ["request_type", "VARCHAR(10)", "No", "JSON", "JSON, FORM, or XML"],
                        ["status_code", "INTEGER", "No", "200", "Expected HTTP status on success"],
                        ["body", "JSONField", "Yes", "NULL", "Expected request body schema"],
                        ["query_parameters", "JSONField", "Yes", "NULL", "Expected URL query params"],
                        ["success_response", "JSONField", "Yes", "NULL", "Mock JSON for success case"],
                        ["error_response", "JSONField", "Yes", "NULL", "Mock JSON for error case"],
                        ["avg_response_time", "FLOAT", "No", "0.0", "In milliseconds — updated manually or by Celery (future)"],
                        ["success_rate", "FLOAT", "No", "0.0", "Percentage 0.0-100.0"],
                        ["error_rate", "FLOAT", "No", "0.0", "Percentage 0.0-100.0"],
                        ["module_id", "INTEGER FK", "No", "—", "References apis_module — CASCADE"],
                        ["created_at", "DATETIME", "No", "NOW()", "Auto-set on creation"],
                        ["updated_at", "DATETIME", "No", "NOW()", "Auto-updated on every save"],
                    ],
                    [2000, 1600, 700, 1400, 3660]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 16 — TESTING
                // ════════════════════════════════
                h1("16. Testing Methodologies"),
                ...sp(1),
                p("A multi-layered testing strategy is employed to verify correctness across the platform's recursive relational structures, business logic enforcement, authentication flows, and frontend interface behaviors. Testing is organized into three tiers: Unit, Integration, and Manual Flow."),
                ...sp(1),

                h2("16.1 Unit Testing"),
                p("Unit tests validate isolated model behaviors and utility functions using Django's TestCase framework with a dedicated in-memory SQLite3 test database spun up and torn down for each test run."),
                ...sp(1),
                h3("Test Suite: auth_users"),
                tbl(
                    ["Test Case", "Description", "Expected Outcome"],
                    [
                        ["test_user_creation", "Creates User with all custom fields, verifies isEmailVerified defaults to False", "User saved, isEmailVerified=False"],
                        ["test_otp_single_use", "Validates OTP, then attempts re-validation of same OTP", "Second validation raises ValidationError"],
                        ["test_otp_expiry", "Creates OTP with TTL of 1 second, waits 2 seconds, attempts validation", "Validation fails with OtpExpiredException"],
                        ["test_subscription_api_limit", "Creates user with Basic plan (limit=10), creates 10 APIs, attempts 11th", "11th creation returns HTTP 403 with quota message"],
                        ["test_activitylog_api_created", "Creates API record, queries ActivityLog", "Log entry with action=API_CREATED exists"],
                    ],
                    [2600, 3400, 3360]
                ),
                ...sp(1),
                h3("Test Suite: apis"),
                tbl(
                    ["Test Case", "Description", "Expected Outcome"],
                    [
                        ["test_slug_auto_generation", "Creates API with name 'Get User Profile'", "Slug field == 'get-user-profile'"],
                        ["test_slug_duplicate_isolation", "Creates two APIs with same name in same module", "Second slug appended with unique suffix"],
                        ["test_json_field_storage", "Saves API with complex nested JSON body", "Retrieved JSON matches input exactly"],
                        ["test_m2m_header_assignment", "Creates API, assigns Header, retrieves API", "api.headers.count() == 1"],
                        ["test_cascade_module_delete", "Deletes Module containing 5 APIs", "All 5 APIs deleted, no orphans in DB"],
                        ["test_cascade_project_delete", "Deletes Project containing 2 Modules (10 total APIs)", "All Modules and APIs deleted"],
                    ],
                    [2600, 3400, 3360]
                ),
                ...sp(1),

                h2("16.2 Integration Testing"),
                p("Integration tests verify correct behavior across multiple interacting components, particularly the cascade deletion chain and the subscription enforcement flow."),
                ...sp(1),
                h3("Critical Integration Test: Full Hierarchy Cascade"),
                codeBlock([
                    "# tests/test_cascade.py",
                    "class TestCascadeDeletion(TestCase):",
                    "    def setUp(self):",
                    "        self.user = User.objects.create_user(...)",
                    "        self.workspace = WorkSpace.objects.create(owner=self.user, ...)",
                    "        self.project = Project.objects.create(workspace=self.workspace, ...)",
                    "        self.module = Module.objects.create(project=self.project, ...)",
                    "        for i in range(5):",
                    "            API.objects.create(module=self.module, ...)",
                    "",
                    "    def test_workspace_cascade_deletes_everything(self):",
                    "        workspace_id = self.workspace.id",
                    "        self.workspace.delete()",
                    "        self.assertEqual(Project.objects.filter(",
                    "            workspace_id=workspace_id).count(), 0)",
                    "        self.assertEqual(Module.objects.filter(",
                    "            project__workspace_id=workspace_id).count(), 0)",
                    "        self.assertEqual(API.objects.filter(",
                    "            module__project__workspace_id=workspace_id).count(), 0)",
                ]),
                ...sp(1),

                h2("16.3 Manual Testing Checklist"),
                tbl(
                    ["Test Area", "Test Action", "Pass Criteria"],
                    [
                        ["Registration Flow", "Submit registration form with valid and invalid data", "Valid: OTP email received within 30s; Invalid: inline validation errors shown"],
                        ["OTP Login", "Request OTP, wait 15 minutes, attempt login", "Expired OTP rejected; fresh OTP succeeds"],
                        ["Workspace Invite", "Send invite to registered user, accept from recipient account", "Recipient sees workspace in their dashboard after acceptance"],
                        ["Environment Toggle", "Toggle project_mode from PRODUCTION to UAT", "Base URL displayed in all API full paths switches to uat_url"],
                        ["Quota Enforcement", "Create APIs up to plan limit, attempt one more", "Paywall message shown; no database record created"],
                        ["API JSON Blocks", "Submit API with complex nested JSON body", "Detail page renders JSON in readable monospace block without layout overflow"],
                        ["Session Expiry", "Leave session idle past configured expiry, attempt a protected view", "Redirected to login page; session cookie cleared"],
                        ["Cross-Tenant Isolation", "Log in as User B, manually craft URL to User A's API", "HTTP 403 or 404 — zero data exposure"],
                        ["Cascade Delete UI", "Delete a project from dashboard", "Confirmation modal shown; on confirm, all child modules and APIs removed from UI"],
                    ],
                    [2200, 3200, 3960]
                ),
                ...sp(1),

                h2("16.4 Test Coverage Summary"),
                tbl(
                    ["Domain", "Unit Tests", "Integration Tests", "Manual Tests", "Coverage Target"],
                    [
                        ["auth_users", "18 cases", "6 cases", "4 flows", "95%"],
                        ["work_space", "10 cases", "4 cases", "3 flows", "90%"],
                        ["projects", "8 cases", "3 cases", "2 flows", "90%"],
                        ["apis", "14 cases", "5 cases", "4 flows", "88%"],
                        ["email_service", "4 cases", "2 cases", "2 flows", "80%"],
                        ["Overall Platform", "54 cases", "20 cases", "15 flows", "90%+"],
                    ],
                    [2200, 1600, 2000, 1800, 2760]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 17 — LIMITATIONS
                // ════════════════════════════════
                h1("17. Defined Limitations"),
                ...sp(1),
                p("The current version of the API Doc Platform is a feature-complete MVP (Minimum Viable Product) that delivers on its core promise of centralized API documentation and workspace collaboration. However, several architectural and functional limitations exist in v1.0 that are acknowledged below with planned resolution paths."),
                ...sp(1),

                h2("17.1 Passive Analytics Engine"),
                p("The most significant architectural limitation is that the platform's performance analytics fields (avg_response_time, success_rate, error_rate) are populated manually by developers rather than being captured automatically through live API traffic interception."),
                ...sp(1),
                p("The platform currently lacks an embedded API Gateway or Network Proxy layer. It cannot intercept actual HTTP traffic between frontend clients and backend servers to measure response times or success/error rates in real-time. This means:"),
                bullet("Analytics data reflects developer estimates or manual test results rather than true production measurements"),
                bullet("There is no automated alerting when error_rate crosses a threshold"),
                bullet("Trending data over time is not available — only point-in-time snapshots"),
                ...sp(1),
                callout("➤", "Planned Resolution", "Phase 6 roadmap includes Celery-based synthetic ping workers that send automated HTTP requests to every documented endpoint on a configurable schedule and update analytics fields with measured results. This replaces manual entry with near-real-time automated measurements.", C.lightGray, C.accent2),
                ...sp(1),

                h2("17.2 No Bulk Import / Export"),
                p("Teams migrating existing API catalogs from Postman, Insomnia, or Swagger documentation into the platform must re-enter every endpoint manually through the web interface. For large projects with 50-200+ endpoints, this is a significant migration cost."),
                ...sp(1),
                p("Similarly, there is no export mechanism to generate Postman Collections or OpenAPI specification files from the platform's stored data, limiting interoperability with teams that use these tools alongside the platform."),
                ...sp(1),

                h2("17.3 No Live Mock Server"),
                p("While the platform stores success_response and error_response mock JSON for every API, it does not expose these mocks as actual HTTP endpoints. Frontend developers cannot currently configure their applications to point at a platform-hosted mock URL and receive the documented mock response."),
                ...sp(1),

                h2("17.4 Limitations Summary"),
                tbl(
                    ["Limitation", "Severity", "Affected Users", "Planned Fix Version"],
                    [
                        ["Manual analytics only — no live traffic capture", "High", "All users tracking API health", "v2.0 — Celery Workers"],
                        ["No Postman / Swagger / OpenAPI import", "High", "Teams migrating existing docs", "v2.0 — Import Pipeline"],
                        ["No OpenAPI export", "Medium", "Teams needing interoperability", "v2.0 — Export Pipeline"],
                        ["No live mock server endpoints", "Medium", "Frontend developers", "v2.0 — Dynamic Mock Server"],
                        ["Single admin role per workspace (no RBAC)", "Medium", "Large teams needing granular access", "v2.1 — Role-Based Access"],
                        ["No webhook / CI-CD event notifications", "Low", "DevOps engineers", "v3.0 — Webhook System"],
                        ["No API versioning support", "Low", "Teams managing v1/v2 APIs", "v2.1 — Version Management"],
                        ["No mobile / PWA interface", "Low", "Developers on mobile", "v3.0 — Mobile Optimization"],
                    ],
                    [3200, 1200, 2400, 2560]
                ),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 18 — FUTURE SCOPE
                // ════════════════════════════════
                h1("18. Future Scope & Advancements"),
                ...sp(1),
                p("The API Doc Platform is architecturally designed as an extensible foundation. The following advancement roadmap is organized into three release phases, each building on the previous to transform the platform from a documentation repository into a fully autonomous API intelligence and governance system."),
                ...sp(1),

                h2("18.1 Version 2.0 Roadmap — Automation & Interoperability"),
                ...sp(1),

                h3("18.1.1 Dynamic Live Mock Server"),
                p("The mock server feature will generate live, routable HTTP endpoints directly from an API record's stored success_response and error_response JSON fields. Implementation approach:"),
                bullet("Django URL dispatcher dynamically registers paths based on workspace slug + project slug + module slug + API slug"),
                bullet("Mock server views inspect the request's Accept header and return the appropriate stored mock response"),
                bullet("Response delay simulation using avg_response_time field to make mocks behave realistically"),
                bullet("Mock server endpoints isolated per workspace — no cross-tenant data exposure"),
                ...sp(1),

                h3("18.1.2 Swagger / OpenAPI 3.0 Import Pipeline"),
                p("The import pipeline will accept a raw swagger.json or openapi.yaml file and automatically generate the complete hierarchy of Project, Module, and API records from the specification:"),
                ...sp(1),
                codeBlock([
                    "# Future: apis/import_handlers.py",
                    "def import_from_openapi(openapi_json: dict, workspace: WorkSpace):",
                    "    project = Project.objects.create(",
                    "        project_name=openapi_json['info']['title'],",
                    "        base_url=openapi_json['servers'][0]['url'],",
                    "        workspace=workspace",
                    "    )",
                    "    for path, methods in openapi_json['paths'].items():",
                    "        module_name = path.split('/')[1]  # group by first path segment",
                    "        module, _ = Module.objects.get_or_create(",
                    "            module_name=module_name, project=project",
                    "        )",
                    "        for method, spec in methods.items():",
                    "            API.objects.create(",
                    "                api_name=spec.get('summary', path),",
                    "                endpoint=path, method=method.upper(),",
                    "                module=module",
                    "            )",
                ]),
                ...sp(1),

                h3("18.1.3 Celery-Based Synthetic Monitoring"),
                p("Redis-backed Celery workers will periodically ping every documented endpoint to automatically update analytics fields:"),
                bullet("Celery Beat scheduler triggers ping tasks every 15 minutes for active API records"),
                bullet("Each worker constructs the full URL: project.get_active_url() + api.endpoint"),
                bullet("Worker measures response time, HTTP status code, and classifies as success or error"),
                bullet("Atomic database update sets avg_response_time, success_rate, error_rate on the API record"),
                bullet("AlertLog entry created when error_rate exceeds configured threshold (e.g., 5%)"),
                ...sp(1),

                h2("18.2 Version 2.1 Roadmap — Governance & Collaboration"),
                ...sp(1),
                h3("Role-Based Access Control (RBAC)"),
                p("Granular permission levels within workspaces beyond the current binary Owner/Member model:"),
                ...sp(1),
                tbl(
                    ["Role", "Permissions"],
                    [
                        ["Viewer", "Read-only access to all API schemas and analytics within accessible workspaces"],
                        ["Editor", "Create and edit APIs, modules, and projects — cannot delete or manage members"],
                        ["Admin", "Full access including workspace settings and member management — cannot delete workspace"],
                        ["Owner", "All Admin permissions plus workspace deletion and subscription management"],
                    ],
                    [2000, 7360]
                ),
                ...sp(1),

                h3("API Versioning"),
                p("First-class support for managing multiple versions of an API within the same Module tree. Each API record will gain a version field (e.g., v1, v2, v3) with the ability to deprecate older versions and flag breaking changes between versions."),
                ...sp(1),

                h2("18.3 Version 3.0 Roadmap — Intelligence Layer"),
                bullet("AI Schema Assistant — LLM-powered feature that generates API schema suggestions from a plain-English endpoint description, auto-populating body, query_parameters, success_response, and error_response fields"),
                bullet("CI/CD Integration — GitHub Actions and GitLab CI webhooks that automatically update API records when backend endpoint code is merged, maintaining zero-lag between code and documentation"),
                bullet("Team Analytics Dashboard — Workspace-level dashboard showing documentation completeness percentage, most-accessed endpoints, endpoints with degrading error rates, and per-developer contribution metrics"),
                bullet("Public API Portal — Workspace owners can publish a branded, public-facing API documentation portal generated from their workspace data — suitable for third-party developer documentation"),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 19 — SECURITY DEEP DIVE
                // ════════════════════════════════
                h1("19. Security Architecture Deep Dive"),
                ...sp(1),
                p("Given that the platform stores sensitive API schemas, authentication tokens, and team workspace configurations, security is a first-class architectural concern. This chapter details the security measures implemented across every layer of the platform."),
                ...sp(1),

                h2("19.1 Authentication Security"),
                tbl(
                    ["Security Control", "Implementation", "Threat Mitigated"],
                    [
                        ["OTP Single-Use Enforcement", "is_used flag set True on first validation, subsequent checks reject used OTPs", "Replay attacks on intercepted OTP codes"],
                        ["OTP Time-Limited TTL", "created_at + TTL compared against now() on every validation", "Brute-force attacks via extended OTP validity windows"],
                        ["Cryptographic Session Signing", "Django signs session cookies with SECRET_KEY using HMAC-SHA256", "Session cookie forgery and tampering"],
                        ["HTTPS-Only Cookies", "SESSION_COOKIE_SECURE=True in production", "Session cookie interception over HTTP"],
                        ["HttpOnly Cookies", "SESSION_COOKIE_HTTPONLY=True", "JavaScript XSS attacks stealing session cookies"],
                        ["CSRF Protection", "Django's CsrfViewMiddleware active on all POST endpoints", "Cross-Site Request Forgery attacks"],
                    ],
                    [2500, 3000, 3860]
                ),
                ...sp(1),

                h2("19.2 Data Isolation Controls"),
                p("Every view that queries workspace, project, module, or API data enforces user-scoped QuerySets. The following pattern is enforced across the entire codebase:"),
                ...sp(1),
                codeBlock([
                    "# Every protected view follows this pattern",
                    "from django.contrib.auth.decorators import login_required",
                    "from django.db.models import Q",
                    "",
                    "@login_required",
                    "def api_detail(request, workspace_slug, project_slug, module_slug, api_slug):",
                    "    # Build the accessibility check into the queryset itself",
                    "    api = get_object_or_404(",
                    "        API.objects.select_related(",
                    "            'module__project__workspace'",
                    "        ).prefetch_related('headers', 'tokens'),",
                    "        slug=api_slug,",
                    "        module__project__workspace__in=get_accessible_workspaces(request.user)",
                    "    )",
                    "    # If workspace is not accessible, get_object_or_404 returns 404",
                    "    # — zero information leakage about resource existence",
                    "    return render(request, 'api_detail.html', {'api': api})",
                ]),
                ...sp(1),

                h2("19.3 Input Validation"),
                bullet("All form inputs are validated through Django's form framework before reaching the model layer — preventing SQL injection, XSS injection, and oversized payload attacks"),
                bullet("JSONField inputs for body, query_parameters, success_response, and error_response are validated as parseable JSON before storage — rejecting malformed payloads with descriptive error messages"),
                bullet("URL fields (base_url, uat_url) are validated by Django's URLValidator — preventing storage of non-HTTP/HTTPS scheme values that could be used for SSRF attacks in future automated ping features"),
                bullet("Phone number fields enforce format validation to prevent overflow attacks via oversized string inputs"),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 20 — DEPLOYMENT GUIDE
                // ════════════════════════════════
                h1("20. Deployment Architecture"),
                ...sp(1),
                p("This chapter documents the recommended deployment architecture for production environments, covering server configuration, environment variable management, static file serving, process management, and database setup."),
                ...sp(1),

                h2("20.1 Production Stack Architecture"),
                tbl(
                    ["Layer", "Technology", "Role"],
                    [
                        ["Reverse Proxy / SSL Termination", "Nginx 1.24+", "Terminates HTTPS, serves static files, forwards dynamic requests to Gunicorn"],
                        ["Application Server", "Gunicorn 21+ (WSGI)", "Multi-worker Django process manager"],
                        ["Application Framework", "Django 5.2 + DRF", "Business logic, ORM, templating"],
                        ["Database", "PostgreSQL 14+ (AWS RDS or self-hosted)", "Persistent relational data storage"],
                        ["Process Manager", "systemd / supervisor", "Manages Gunicorn process lifecycle, auto-restart on crash"],
                        ["Static Files", "WhiteNoise + Nginx", "Efficient static asset serving without S3 dependency"],
                        ["Environment Config", "python-decouple + .env file", "Secure runtime secret injection"],
                        ["Email Relay", "Amazon SES / SendGrid", "Transactional OTP and invitation emails"],
                    ],
                    [2400, 2600, 4360]
                ),
                ...sp(1),

                h2("20.2 Environment Variables (.env)"),
                codeBlock([
                    "# .env — NEVER commit this file to version control",
                    "SECRET_KEY=your-cryptographically-random-50-char-secret",
                    "DEBUG=False",
                    "ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com",
                    "",
                    "# Database (PostgreSQL production)",
                    "DB_ENGINE=django.db.backends.postgresql",
                    "DB_NAME=apidoc_production",
                    "DB_USER=apidoc_user",
                    "DB_PASSWORD=strong-database-password",
                    "DB_HOST=your-rds-endpoint.rds.amazonaws.com",
                    "DB_PORT=5432",
                    "",
                    "# Email SMTP",
                    "EMAIL_HOST=email-smtp.us-east-1.amazonaws.com",
                    "EMAIL_PORT=587",
                    "EMAIL_HOST_USER=your-smtp-user",
                    "EMAIL_HOST_PASSWORD=your-smtp-password",
                    "DEFAULT_FROM_EMAIL=noreply@yourdomain.com",
                    "",
                    "# OTP Settings",
                    "OTP_TTL_SECONDS=600",
                ]),
                ...sp(1),

                h2("20.3 Nginx Configuration"),
                codeBlock([
                    "# /etc/nginx/sites-available/apidoc",
                    "server {",
                    "    listen 443 ssl;",
                    "    server_name yourdomain.com;",
                    "    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;",
                    "    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;",
                    "",
                    "    location /static/ {",
                    "        alias /var/www/apidoc/staticfiles/;",
                    "        expires 30d;",
                    "    }",
                    "",
                    "    location / {",
                    "        proxy_pass http://127.0.0.1:8000;",
                    "        proxy_set_header Host $host;",
                    "        proxy_set_header X-Real-IP $remote_addr;",
                    "        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;",
                    "        proxy_set_header X-Forwarded-Proto $scheme;",
                    "    }",
                    "}",
                    "server {",
                    "    listen 80;",
                    "    server_name yourdomain.com;",
                    "    return 301 https://$host$request_uri;  # Force HTTPS",
                    "}",
                ]),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 21 — CONCLUSION
                // ════════════════════════════════
                h1("21. Conclusion"),
                ...sp(1),
                p("The API Doc Platform represents a carefully considered, architecturally sound solution to one of the most persistent and underappreciated problems in modern software engineering: the gap between what an API actually does and what the team consuming it believes it does."),
                ...sp(1),
                p("By building documentation into a structured, database-backed, access-controlled, and version-aware platform rather than treating it as a file-system artifact, the platform closes this gap at its source. Every endpoint becomes a living record — queryable, filterable, shareable, and analytically trackable — rather than a stale paragraph in a forgotten wiki page."),
                ...sp(1),
                p("The five-domain Django architecture (auth_users, work_space, projects, apis, email_service) provides clean separation of concerns with no circular dependencies, making each domain independently testable and extensible. The hierarchical data model (Workspace \u2192 Project \u2192 Module \u2192 API) mirrors the organizational structures teams already use, ensuring rapid adoption without retraining."),
                ...sp(1),
                p("The platform's subscription-tier quota system, OTP-based authentication, multi-tenant data isolation, and immutable activity logging demonstrate that enterprise-grade SaaS concerns can be addressed from day one using entirely open-source components — without the overhead of commercial licensing."),
                ...sp(1),
                p("The acknowledged limitations — live traffic analytics, bulk import/export, mock server endpoints — are deliberately scoped for the next development phase and do not diminish the core value delivered by v1.0. The roadmap from manual analytics to Celery-powered automated monitoring, from manual entry to OpenAPI import, and from static documentation to AI-assisted schema generation, is a clear and technically viable path to a comprehensive API intelligence platform."),
                ...sp(1),
                p("In conclusion, the API Doc Platform delivers on every stated objective: it centralizes API contracts, enables dynamic environment management, captures exhaustive endpoint detail, enforces commercial quota governance, and provides forensic audit trails — all within a stable, extensible, cost-effective Django foundation that is production-ready today and enterprise-scalable tomorrow."),
                ...sp(1),
                pb(),

                // ════════════════════════════════
                // CH 22 — REFERENCES
                // ════════════════════════════════
                h1("22. References"),
                ...sp(1),
                p("The following authoritative references were consulted during the design, architecture, and development of the API Doc Platform:"),
                ...sp(1),

                h2("22.1 Core Framework Documentation"),
                tbl(
                    ["#", "Source", "URL / Reference"],
                    [
                        ["1", "Django 5.2 Complete Documentation — Models, Views, Templates, ORM, Security", "https://docs.djangoproject.com/en/5.2/"],
                        ["2", "Django REST Framework Architecture Specifications — Serializers, ViewSets, Authentication", "https://www.django-rest-framework.org/"],
                        ["3", "Django AbstractUser Reference — Custom user model implementation patterns", "https://docs.djangoproject.com/en/5.2/topics/auth/customizing/"],
                        ["4", "Django Signals Documentation — post_save, post_delete signal dispatching", "https://docs.djangoproject.com/en/5.2/topics/signals/"],
                        ["5", "Django ORM QuerySet API — select_related, prefetch_related optimization", "https://docs.djangoproject.com/en/5.2/ref/models/querysets/"],
                    ],
                    [500, 3500, 5360]
                ),
                ...sp(1),

                h2("22.2 Supporting Libraries"),
                tbl(
                    ["#", "Library", "Purpose", "PyPI URL"],
                    [
                        ["6", "python-decouple 3.8+", "Runtime .env variable injection isolating secrets from version control", "https://pypi.org/project/python-decouple/"],
                        ["7", "django-extensions", "Shell Plus, model visualization, RunScript management commands", "https://pypi.org/project/django-extensions/"],
                        ["8", "psycopg2-binary", "PostgreSQL database adapter enabling production PostgreSQL connectivity", "https://pypi.org/project/psycopg2-binary/"],
                        ["9", "whitenoise", "Production static file serving without a separate CDN or S3 bucket", "https://pypi.org/project/whitenoise/"],
                        ["10", "gunicorn", "Production WSGI server for multi-worker Django deployment", "https://pypi.org/project/gunicorn/"],
                    ],
                    [500, 2200, 3200, 3460]
                ),
                ...sp(1),

                h2("22.3 Architecture & Design References"),
                tbl(
                    ["#", "Source", "Reference Type"],
                    [
                        ["11", "OpenAPI Specification 3.0 — REST API description standard targeted for v2.0 import/export pipeline", "Technical Standard — https://spec.openapis.org/oas/v3.0.3"],
                        ["12", "PostgreSQL 14 Official Documentation — JSON column support, indexing strategies, ACID compliance", "Database Reference — https://www.postgresql.org/docs/14/"],
                        ["13", "Celery Distributed Task Queue — Async worker architecture for v2.0 synthetic ping automation", "Framework Docs — https://docs.celeryq.dev/"],
                        ["14", "Mermaid JS Documentation — Diagram-as-code syntax for DFD, ER, and class diagram representations", "Tooling Docs — https://mermaid.js.org/"],
                        ["15", "Twelve-Factor App Methodology — Configuration, backing services, processes, and disposability principles", "Architectural Principle — https://12factor.net/"],
                        ["16", "OWASP Django Security Cheatsheet — CSRF, XSS, injection, session management best practices", "Security Reference — https://cheatsheetseries.owasp.org/"],
                        ["17", "AWS EC2 and RDS Documentation — Compute and managed database deployment guides", "Infra Reference — https://docs.aws.amazon.com/"],
                        ["18", "Conway's Law — Organizational communication structures and their impact on system design", "Academic Reference — Melvin Conway, 1967"],
                    ],
                    [500, 4500, 4360]
                ),
                ...sp(1),
                ...sp(2),
                new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 600, after: 200 },
                    border: { top: { style: BorderStyle.SINGLE, size: 8, color: C.accent, space: 8 } },
                    children: [new TextRun({ text: "\u2014  End of Document  \u2014", size: 24, font: "Arial", color: "888888", italics: true })]
                }),
                new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 80, after: 80 },
                    children: [new TextRun({ text: "API Doc Platform  \u2022  Full Technical Project Documentation  \u2022  v2.0  \u2022  2025", size: 18, font: "Arial", color: "BBBBBB" })]
                }),
            ]
        }
    ]
});

Packer.toBuffer(doc).then(buf => {
    fs.writeFileSync('/home/claude/API_Doc_Platform_v2.docx', buf);
    console.log('Done!');
}).catch(e => { console.error(e); process.exit(1); });