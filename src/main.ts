/**
 * B2B Buyer-Signal MCP Server v1.0
 * By Elisabeth Hitz — built from 10+ years of B2B enterprise sales experience
 *
 * 6 tools for AI sales agents to INTERPRET buyer signals — not scrape them.
 * The user provides signal data (a job posting, funding announcement, tech-stack change,
 * leadership shift, etc.); this MCP returns structured outreach implications.
 *
 * Why not data scraping? Live LinkedIn / Crunchbase / Apollo scraping has legal +
 * platform-policy risk. This MCP focuses on INTERPRETATION which is the missing layer
 * for AI agents that already have data access via other channels (Apify scrapers,
 * Clay enrichment, paid APIs, etc.).
 *
 * DISCLAIMER: Outputs are structured signal-interpretation frameworks based on
 * publicly-documented B2B sales practice. Not investment advice. Not a substitute
 * for human qualification. Always verify with primary sources before outreach.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// =====================================================
// SERVER METADATA
// =====================================================
const MCP_META = {
  server: "buyer-signal-mcp",
  version: "1.0.0",
  last_verified: "2026-Q2",
  author: "Elisabeth Hitz",
  homepage: "https://elisabethhitz-mcp.netlify.app",
  github: "https://github.com/closermethod/buyer-signal-mcp",
  jurisdiction_caveat: "Outputs are structured B2B-sales signal interpretation frameworks. Not investment, financial, or legal advice. Not a substitute for human qualification. Verify any specific claim about a company, person, or event with primary sources before outreach.",
  data_input_note: "This MCP does NOT scrape data sources. Provide signal payload as input; receive interpretation as output. Use Apify / Clay / Apollo / Crunchbase / LinkedIn ecosystem for upstream data collection."
} as const;

// =====================================================
// HIRING-SIGNAL INTERPRETATION
// =====================================================
const HIRING_SIGNALS: Record<string, any> = {
  "head_of_sales": {
    signal_strength: "Very High",
    interpretation: "Company is scaling revenue function — expect new tooling decisions in next 60-90 days. NEW Head of Sales typically reviews/replaces 30-50% of existing tech stack within first 90 days.",
    outreach_timing: "First contact: week 2-4 of new exec's tenure (post-onboarding, pre-decision)",
    pitch_angle: "Reference their previous-company tech stack (LinkedIn check) — anchor on what worked there",
    common_pitfalls: ["Reaching out week 1 (too early — no authority yet)", "Reaching out month 6+ (decisions already made)", "Generic 'congrats on the new role' opener — read as low-effort"],
    related_signals_to_correlate: ["recent SDR/AE hiring posts", "marketing leadership changes", "funding events", "geo expansion"],
    average_decision_window: "60-120 days from new exec start date"
  },
  "head_of_revenue": {
    signal_strength: "Very High",
    interpretation: "RevOps + Sales + Marketing + CS unification signal. Expect cross-functional tooling decisions and consolidation pressure on point solutions.",
    outreach_timing: "Week 3-5 of tenure",
    pitch_angle: "Lead with consolidation/integration story over best-of-breed pitch",
    common_pitfalls: ["Pitching point solution without integration narrative", "Ignoring CS/RevOps stakeholder mention"],
    related_signals_to_correlate: ["RevOps role hiring", "tech stack consolidation announcements"],
    average_decision_window: "90-180 days"
  },
  "vp_marketing": {
    signal_strength: "High",
    interpretation: "Marketing tech reset incoming. Expect MAP/CRM/content tool reviews. New VP-Marketing replaces ~20-40% of marketing stack in first 6 months.",
    outreach_timing: "Week 2-6",
    pitch_angle: "Performance attribution + pipeline contribution metrics from peer companies",
    common_pitfalls: ["Pitching tools they already use at previous company (research first)", "Generic ROI claims without industry-specific benchmarks"],
    related_signals_to_correlate: ["MAP migration mentions", "content marketing hiring surges", "demand gen role openings"],
    average_decision_window: "60-150 days"
  },
  "sdr_team_expansion": {
    signal_strength: "High",
    interpretation: "Multiple SDR/BDR job posts in 30 days = aggressive outbound investment. Tooling decisions imminent (sales engagement, intent data, AI SDR layers).",
    outreach_timing: "Now — when the team is small enough to influence tooling",
    pitch_angle: "Per-rep ROI math, ramp-time comparisons, AI augmentation angle",
    common_pitfalls: ["Selling to the AE manager when SDR manager owns the decision", "Ignoring SDR ops / RevOps gatekeeper"],
    related_signals_to_correlate: ["SDR ops roles", "AE hiring", "outbound platform job mentions in JDs"],
    average_decision_window: "30-90 days"
  },
  "head_of_data": {
    signal_strength: "Medium-High",
    interpretation: "Data infrastructure investment signal. Expect ETL/reverse-ETL/warehouse tool decisions. AI/ML capabilities likely on roadmap.",
    outreach_timing: "Week 4-8",
    pitch_angle: "Data observability + lineage; AI/ML readiness; warehouse-native architecture",
    common_pitfalls: ["Pitching point analytics tools without data platform narrative"],
    related_signals_to_correlate: ["Data engineer hiring", "ML engineer hiring", "warehouse migration mentions"],
    average_decision_window: "90-240 days"
  },
  "head_of_security": {
    signal_strength: "High",
    interpretation: "Security maturity signal. SOC2/ISO27001/HIPAA-ready. Expect security tooling consolidation, IAM/SIEM/CSPM/cloud security decisions.",
    outreach_timing: "Week 2-6 (often shorter window — security roles move fast)",
    pitch_angle: "Compliance-readiness, audit support, integration with their current SIEM/IAM",
    common_pitfalls: ["Generic 'we're SOC2 compliant' boast — they will ask deep questions", "Ignoring IT/RevOps/Engineering stakeholders"],
    related_signals_to_correlate: ["compliance announcements", "incident disclosures", "fundraise (security investment usually scales with funding)"],
    average_decision_window: "30-120 days (security has faster decision cycle than other functions)"
  }
};

// =====================================================
// FUNDING-SIGNAL INTERPRETATION
// =====================================================
const FUNDING_SIGNALS: Record<string, any> = {
  "seed": {
    signal_strength: "Medium",
    interpretation: "$1-5M raised. Founders still primary decision-makers. Tooling decisions made quickly, often experimentally. Limited budget — $0-50K/yr per tool.",
    outreach_timing: "Within 30 days of announcement (high attention window)",
    pitch_angle: "Founder-friendly pricing, fast value delivery, free tier or trial",
    budget_band: "$0-50K/yr per tool",
    typical_buyers: ["CEO", "CTO", "Founding GTM hire"],
    common_pitfalls: ["Pitching enterprise pricing", "Ignoring founder DMs in favor of formal channels", "Long sales cycles will lose them"],
    average_decision_window: "1-4 weeks"
  },
  "series_a": {
    signal_strength: "High",
    interpretation: "$5-25M raised. Building real GTM machinery. First Head of Sales/RevOps/Marketing usually hired in this window. Tooling decisions become deliberate.",
    outreach_timing: "Within 60 days",
    pitch_angle: "ROI math, scaling case studies from peer Series-A companies",
    budget_band: "$25-150K/yr per tool",
    typical_buyers: ["VP Sales", "Head of RevOps", "VP Marketing", "Founder still involved"],
    common_pitfalls: ["Treating them like enterprise (too slow)", "Treating them like seed (too discount-y)"],
    average_decision_window: "30-90 days"
  },
  "series_b": {
    signal_strength: "High",
    interpretation: "$25-75M raised. International expansion likely. First international hires being made. Compliance-ready (SOC2 minimum). Stack consolidation pressure starts.",
    outreach_timing: "Within 90 days",
    pitch_angle: "International market support, compliance frameworks, integration depth",
    budget_band: "$50-300K/yr per tool",
    typical_buyers: ["VP Sales / CRO", "VP RevOps", "VP IT", "Procurement involvement starts"],
    common_pitfalls: ["Underestimating procurement length", "Pitching point tools without integration story"],
    average_decision_window: "60-180 days"
  },
  "series_c_plus": {
    signal_strength: "Medium",
    interpretation: "$50M+ raised. Mature GTM. Procurement-led decisions. Long sales cycles. Often replacing existing tooling rather than greenfield.",
    outreach_timing: "Multi-touch over 6-12 months",
    pitch_angle: "Replace [incumbent] with [you] — direct competitive displacement",
    budget_band: "$100K-$2M+/yr per tool",
    typical_buyers: ["CRO", "CFO", "Procurement", "RFP committee"],
    common_pitfalls: ["Cold outbound rarely works alone — need warm intro or analyst influence", "Ignoring procurement timeline"],
    average_decision_window: "180-540 days"
  },
  "ipo_recent": {
    signal_strength: "Medium",
    interpretation: "Public listing event. Compliance + audit pressure intensifies. Stack often gets reviewed/consolidated. SOX-readiness signal.",
    outreach_timing: "12-18 month window post-IPO",
    pitch_angle: "Audit-readiness, SOX controls, public-co security posture",
    budget_band: "$200K-$5M+/yr per tool",
    typical_buyers: ["CFO", "Chief Compliance", "Internal Audit", "Procurement"],
    common_pitfalls: ["Ignoring SOX timeline pressure", "Selling on growth vs. compliance"],
    average_decision_window: "180-720 days"
  },
  "down_round": {
    signal_strength: "Medium (negative)",
    interpretation: "Cost-cutting signal. Stack consolidation imminent. Tooling reductions announced. Renewals scrutinized.",
    outreach_timing: "Avoid first 90 days. Re-engage at 180+ days post-event with consolidation/cost-savings angle.",
    pitch_angle: "Consolidation savings, replace [N] tools with one, total cost of ownership",
    budget_band: "Whatever they're cutting — frame your tool as net-negative cost",
    typical_buyers: ["CFO", "CRO under cost pressure", "RevOps charged with consolidation"],
    common_pitfalls: ["Pitching new spend during austerity", "Missing the consolidation angle entirely"],
    average_decision_window: "Variable — driven by board reset"
  }
};

// =====================================================
// TECH-STACK CHANGE INTERPRETATION
// =====================================================
const TECH_STACK_SIGNALS: Record<string, any> = {
  "added_competitor": {
    signal_strength: "High (negative)",
    interpretation: "Just signed with a competitor. Window is closed for 12-36 months unless contract renewal nears OR implementation fails.",
    outreach_timing: "Re-engage 90-120 days before their typical contract renewal (annual: month 9-10; multi-year: ~6 months prior to end)",
    pitch_angle: "Switch-cost reduction, migration playbook, gotchas of incumbent",
    common_pitfalls: ["Wasting cycles in their honeymoon phase", "Aggressive 'rip and replace' pitching too early"],
    average_decision_window: "Wait it out + warm-up touches"
  },
  "removed_competitor": {
    signal_strength: "Very High (positive)",
    interpretation: "They just churned from a competitor. ACTIVE buying window. They've already done category research — focus on differentiation, not category education.",
    outreach_timing: "Within 7-14 days of detection",
    pitch_angle: "Know what they had, name the gap that drove churn, show your delta",
    common_pitfalls: ["Treating them like new prospects (they're not — they're educated buyers)", "Not asking what specifically broke at the previous vendor"],
    average_decision_window: "30-60 days (they're motivated)"
  },
  "added_warehouse": {
    signal_strength: "Medium-High",
    interpretation: "Snowflake / BigQuery / Databricks / Redshift signal. Data maturity tipping point. Reverse-ETL, BI, data observability decisions all likely in next 6 months.",
    outreach_timing: "30-90 days after adoption (post-implementation, pre-saturation)",
    pitch_angle: "Warehouse-native architecture, sync efficiency, data freshness",
    common_pitfalls: ["Pitching data tools without warehouse-native angle", "Ignoring data team gatekeeper"],
    average_decision_window: "60-180 days"
  },
  "added_compliance_tool": {
    signal_strength: "Medium-High",
    interpretation: "SOC2 / ISO27001 / HIPAA preparation underway. Security stack expansion. Audit-readiness signal.",
    outreach_timing: "60-180 days (audit prep extends decisions)",
    pitch_angle: "Security/compliance complement, evidence collection, audit-readiness",
    common_pitfalls: ["Ignoring auditor / compliance officer gatekeeper", "Generic compliance claims"],
    average_decision_window: "60-180 days"
  },
  "removed_legacy_crm": {
    signal_strength: "Very High (positive)",
    interpretation: "Salesforce/HubSpot displacement. Major investment decision being made. Multi-stakeholder, 6-18 month decision cycle.",
    outreach_timing: "Within 30 days of detection",
    pitch_angle: "Migration playbook, integration with new CRM, parallel-run tactics",
    common_pitfalls: ["Selling without CRM integration story", "Ignoring the data migration risk lens"],
    average_decision_window: "180-540 days"
  }
};

// =====================================================
// LEADERSHIP-CHANGE INTERPRETATION
// =====================================================
const LEADERSHIP_SIGNALS: Record<string, any> = {
  "ceo_change": {
    signal_strength: "Very High",
    interpretation: "Company-wide reset. Strategy review imminent. All major spend will be reviewed. New CEO typically replaces/reviews 30-60% of tooling within first 12 months.",
    outreach_timing: "Week 4-8 of new CEO tenure",
    pitch_angle: "Strategic alignment with new CEO's prior-company stack and priorities",
    common_pitfalls: ["Reaching out in week 1 (too early)", "Not researching CEO's prior company tech preferences"],
    average_decision_window: "120-360 days"
  },
  "cfo_change": {
    signal_strength: "High",
    interpretation: "Cost discipline + audit pressure incoming. Stack rationalization. Renewal scrutiny.",
    outreach_timing: "Week 6-10 of new CFO tenure",
    pitch_angle: "ROI/payback period math, consolidation savings, audit-readiness",
    common_pitfalls: ["Generic ROI claims without specific peer benchmarks"],
    average_decision_window: "60-180 days"
  },
  "cto_change": {
    signal_strength: "High",
    interpretation: "Technical stack reset. Architecture review. Often replaces 20-40% of dev tools in first 9 months.",
    outreach_timing: "Week 4-12",
    pitch_angle: "Architecture compatibility with their prior-company stack",
    common_pitfalls: ["Pitching tools they already adopted at previous company without checking", "Not respecting build-vs-buy lens"],
    average_decision_window: "90-240 days"
  },
  "cmo_change": {
    signal_strength: "Medium-High",
    interpretation: "Marketing reset. MAP / content / attribution decisions in 90 days. Brand work likely.",
    outreach_timing: "Week 3-8",
    pitch_angle: "Performance attribution, pipeline contribution, peer-CMO playbook references",
    common_pitfalls: ["Ignoring demand-gen vs brand-marketing distinction"],
    average_decision_window: "60-180 days"
  },
  "founder_departure": {
    signal_strength: "High (negative or positive)",
    interpretation: "Major culture/strategy signal. If founder out = professionalization signal. If founder back as CEO = reset signal. Either way, expect tooling review.",
    outreach_timing: "Week 4-8 (let dust settle)",
    pitch_angle: "Tailor based on direction — professionalization (mature tooling) or reset (lean tooling)",
    common_pitfalls: ["Not reading the post-departure narrative carefully"],
    average_decision_window: "120-360 days"
  }
};

// =====================================================
// EXPANSION SIGNALS
// =====================================================
const EXPANSION_SIGNALS: Record<string, any> = {
  "international_office_opening": {
    signal_strength: "Very High",
    interpretation: "New geo expansion. Localized tooling needs immediately: country compliance, language support, payment infrastructure, in-country payroll/EOR.",
    outreach_timing: "Within 30 days of announcement",
    pitch_angle: "Country-specific compliance, language support, in-region case studies",
    common_pitfalls: ["Generic international pitch", "Not naming specific country regulatory environment"],
    average_decision_window: "30-90 days (urgency is real)"
  },
  "vertical_expansion": {
    signal_strength: "Medium-High",
    interpretation: "Moving into new industry vertical. New compliance requirements, vertical-specific case studies needed. New buyer personas.",
    outreach_timing: "30-90 days",
    pitch_angle: "Vertical-specific compliance, industry case studies, partner ecosystem in new vertical",
    common_pitfalls: ["Treating new-vertical buyers like existing-vertical buyers (they have different language)"],
    average_decision_window: "60-180 days"
  },
  "product_launch": {
    signal_strength: "Medium",
    interpretation: "New product category for the company. New revenue motion. Often new GTM team builds out — tooling decisions parallel to product launch.",
    outreach_timing: "30-90 days post-launch",
    pitch_angle: "GTM enablement for new product line, peer launch case studies",
    common_pitfalls: ["Pitching general tools when they need product-launch-specific support"],
    average_decision_window: "60-180 days"
  }
};

// =====================================================
// COMPOSITE INTENT SCORING (for multiple signals)
// =====================================================
const SIGNAL_WEIGHTS: Record<string, number> = {
  "head_of_sales": 35,
  "head_of_revenue": 35,
  "head_of_security": 30,
  "vp_marketing": 25,
  "sdr_team_expansion": 25,
  "head_of_data": 20,
  "seed": 15,
  "series_a": 25,
  "series_b": 30,
  "series_c_plus": 20,
  "ipo_recent": 25,
  "down_round": -10,
  "added_competitor": -40,
  "removed_competitor": 45,
  "added_warehouse": 20,
  "added_compliance_tool": 20,
  "removed_legacy_crm": 40,
  "ceo_change": 35,
  "cfo_change": 25,
  "cto_change": 25,
  "cmo_change": 25,
  "founder_departure": 20,
  "international_office_opening": 35,
  "vertical_expansion": 25,
  "product_launch": 20
};

// =====================================================
// MCP SERVER
// =====================================================
const server = new Server({ name: "buyer-signal-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "interpret_hiring_signal",
      description: "Interpret a hiring signal (new exec hire, team expansion, role posting). Returns signal strength, outreach timing, pitch angle, common pitfalls, average decision window. Provide signal_type from: head_of_sales, head_of_revenue, head_of_security, vp_marketing, sdr_team_expansion, head_of_data.",
      inputSchema: {
        type: "object",
        properties: { signal_type: { type: "string", enum: Object.keys(HIRING_SIGNALS) } },
        required: ["signal_type"]
      }
    },
    {
      name: "interpret_funding_signal",
      description: "Interpret a funding-event signal. Returns interpretation, budget band, typical buyers, outreach timing, pitfalls. Stages: seed, series_a, series_b, series_c_plus, ipo_recent, down_round.",
      inputSchema: {
        type: "object",
        properties: { funding_stage: { type: "string", enum: Object.keys(FUNDING_SIGNALS) } },
        required: ["funding_stage"]
      }
    },
    {
      name: "interpret_tech_stack_change",
      description: "Interpret a tech-stack change signal. Returns interpretation, outreach timing, pitch angle, decision window. Types: added_competitor, removed_competitor, added_warehouse, added_compliance_tool, removed_legacy_crm.",
      inputSchema: {
        type: "object",
        properties: { change_type: { type: "string", enum: Object.keys(TECH_STACK_SIGNALS) } },
        required: ["change_type"]
      }
    },
    {
      name: "interpret_leadership_change",
      description: "Interpret a leadership-change signal. Returns interpretation, outreach timing, pitch angle. Types: ceo_change, cfo_change, cto_change, cmo_change, founder_departure.",
      inputSchema: {
        type: "object",
        properties: { change_type: { type: "string", enum: Object.keys(LEADERSHIP_SIGNALS) } },
        required: ["change_type"]
      }
    },
    {
      name: "interpret_expansion_signal",
      description: "Interpret a market expansion signal (new geo, vertical, product). Returns implications and outreach playbook. Types: international_office_opening, vertical_expansion, product_launch.",
      inputSchema: {
        type: "object",
        properties: { expansion_type: { type: "string", enum: Object.keys(EXPANSION_SIGNALS) } },
        required: ["expansion_type"]
      }
    },
    {
      name: "score_buyer_intent",
      description: "Given a list of signals observed for a target account, return a composite intent score (0-100) and recommended outreach action. Use this to prioritize an account list.",
      inputSchema: {
        type: "object",
        properties: {
          signals: {
            type: "array",
            items: { type: "string", enum: Object.keys(SIGNAL_WEIGHTS) },
            description: "Array of signal keys observed for this account"
          }
        },
        required: ["signals"]
      }
    },
    {
      name: "get_full_pack",
      description: "Returns the complete signal-interpretation library + metadata. Useful for fine-tuning or full agent context.",
      inputSchema: { type: "object", properties: {} }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "interpret_hiring_signal") {
    const data = HIRING_SIGNALS[(args as any).signal_type];
    if (!data) return { content: [{ type: "text", text: JSON.stringify({ error: "Unknown signal_type. See enum.", _meta: MCP_META }, null, 2) }] };
    return { content: [{ type: "text", text: JSON.stringify({ signal_type: (args as any).signal_type, ...data, _meta: MCP_META }, null, 2) }] };
  }

  if (name === "interpret_funding_signal") {
    const data = FUNDING_SIGNALS[(args as any).funding_stage];
    if (!data) return { content: [{ type: "text", text: JSON.stringify({ error: "Unknown funding_stage. See enum.", _meta: MCP_META }, null, 2) }] };
    return { content: [{ type: "text", text: JSON.stringify({ funding_stage: (args as any).funding_stage, ...data, _meta: MCP_META }, null, 2) }] };
  }

  if (name === "interpret_tech_stack_change") {
    const data = TECH_STACK_SIGNALS[(args as any).change_type];
    if (!data) return { content: [{ type: "text", text: JSON.stringify({ error: "Unknown change_type. See enum.", _meta: MCP_META }, null, 2) }] };
    return { content: [{ type: "text", text: JSON.stringify({ change_type: (args as any).change_type, ...data, _meta: MCP_META }, null, 2) }] };
  }

  if (name === "interpret_leadership_change") {
    const data = LEADERSHIP_SIGNALS[(args as any).change_type];
    if (!data) return { content: [{ type: "text", text: JSON.stringify({ error: "Unknown change_type. See enum.", _meta: MCP_META }, null, 2) }] };
    return { content: [{ type: "text", text: JSON.stringify({ change_type: (args as any).change_type, ...data, _meta: MCP_META }, null, 2) }] };
  }

  if (name === "interpret_expansion_signal") {
    const data = EXPANSION_SIGNALS[(args as any).expansion_type];
    if (!data) return { content: [{ type: "text", text: JSON.stringify({ error: "Unknown expansion_type. See enum.", _meta: MCP_META }, null, 2) }] };
    return { content: [{ type: "text", text: JSON.stringify({ expansion_type: (args as any).expansion_type, ...data, _meta: MCP_META }, null, 2) }] };
  }

  if (name === "score_buyer_intent") {
    const signals = ((args as any).signals as string[]) || [];
    let raw = 0;
    const matched: string[] = [];
    const unknown: string[] = [];
    for (const s of signals) {
      if (SIGNAL_WEIGHTS[s] !== undefined) { raw += SIGNAL_WEIGHTS[s]; matched.push(s); }
      else { unknown.push(s); }
    }
    const score = Math.max(0, Math.min(100, raw));
    let action = "Deprioritize. Add to nurture sequence.";
    if (score >= 75) action = "TIER 1: Reach out within 7 days. Multi-stakeholder outreach. Reference specific signals in opener.";
    else if (score >= 50) action = "TIER 2: Reach out within 21 days. Single-stakeholder personalized outreach.";
    else if (score >= 25) action = "TIER 3: Add to 60-day warm-up sequence. Engage on social before email.";
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          composite_intent_score: score,
          tier: score >= 75 ? 1 : score >= 50 ? 2 : score >= 25 ? 3 : 4,
          recommended_action: action,
          matched_signals: matched,
          unknown_signals: unknown,
          scoring_methodology: "Weighted sum across signal categories. Negative weights for negative signals (active competitor signing, down round). Capped 0-100.",
          _meta: MCP_META
        }, null, 2)
      }]
    };
  }

  if (name === "get_full_pack") {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          pack: "B2B Buyer-Signal MCP — Complete Library v1.0",
          author: "Elisabeth Hitz",
          credentials: ["10+ years B2B enterprise sales experience", "5+ years EMEA territory ownership"],
          modules: {
            hiring_signals: HIRING_SIGNALS,
            funding_signals: FUNDING_SIGNALS,
            tech_stack_signals: TECH_STACK_SIGNALS,
            leadership_signals: LEADERSHIP_SIGNALS,
            expansion_signals: EXPANSION_SIGNALS,
            signal_weights: SIGNAL_WEIGHTS
          },
          _meta: MCP_META
        }, null, 2)
      }]
    };
  }

  return { content: [{ type: "text", text: JSON.stringify({ error: "Unknown tool", _meta: MCP_META }) }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
