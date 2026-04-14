const MODEL = 'claude-sonnet-4-6';
const MODEL_HAIKU = 'claude-haiku-4-5-20251001';

async function callClaude(apiKey, messages, maxTokens = 1000, model = MODEL) {
  const key = (apiKey || '').trim();
  if (!key) throw new Error('No API key set. Go to Settings and add your Claude API key.');
  if (!key.startsWith('sk-ant-')) throw new Error('Invalid API key format. Keys start with sk-ant-…');

  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err.error?.message || err.message || '';
    if (response.status === 401) throw new Error('Invalid API key — check it in Settings.');
    if (response.status === 429) throw new Error('Rate limit hit. Wait a moment and try again.');
    if (response.status === 529) throw new Error('Anthropic is overloaded. Try again shortly.');
    throw new Error(msg || `API error ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

function parseJSON(text) {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}

export async function testApiKey(apiKey) {
  try {
    const text = await callClaude(apiKey, [{ role: 'user', content: 'Reply with the single word: ready' }], 20, MODEL_HAIKU);
    return text.length > 0;
  } catch { return false; }
}

export async function optimizeHeadline(currentHeadline, userProfile, apiKey) {
  const content = `You are a LinkedIn profile optimizer for EU tech recruiters.

USER PROFILE:
${JSON.stringify(userProfile)}

CURRENT HEADLINE: "${currentHeadline}"

Rewrite to maximize recruiter discovery. Rules:
- Max 220 characters
- Lead with role title EU recruiters search for
- Include 2-3 high-value keywords naturally
- Mention visa/relocation openness if applicable
- Do NOT use: passionate, innovative, guru, ninja, rockstar
- Sound human, not keyword-stuffed

Output ONLY a JSON array of 3 variants, no explanation:
["variant 1", "variant 2", "variant 3"]`;
  const text = await callClaude(apiKey, [{ role: 'user', content }], 400);
  return parseJSON(text);
}

export async function optimizeAbout(currentAbout, userProfile, apiKey) {
  const content = `Rewrite this LinkedIn About section for a developer targeting EU software engineering roles.

USER PROFILE:
${JSON.stringify(userProfile)}

CURRENT ABOUT:
"${currentAbout}"

Requirements:
- Max 2000 characters
- Open with a strong first line (recruiters see only first 2 lines before "see more")
- Paragraph 1: who you are + what you build
- Paragraph 2: technical strengths + stack
- Paragraph 3: what you are looking for (EU roles, relocation, visa situation)
- End with skills list: ► React ► Node.js ► Python (scannable)
- No buzzwords. No "I am passionate about". Confident, direct, specific.
- Output plain text only`;
  return await callClaude(apiKey, [{ role: 'user', content }], 800);
}

export async function optimizeExperience(jobEntry, userProfile, apiKey) {
  const content = `Rewrite this LinkedIn experience entry for a developer targeting EU roles.

JOB ENTRY:
${jobEntry}

CANDIDATE CONTEXT:
${JSON.stringify(userProfile)}

Requirements:
- 3-5 bullet points starting with strong action verbs
- Quantify impact wherever possible (even estimates: "reduced load time by ~40%")
- Include tech stack keywords naturally
- Each bullet max 2 lines
- Format as plain bullet list starting with •
- Output bullet points only, no job title or company header`;
  return await callClaude(apiKey, [{ role: 'user', content }], 600);
}

export async function generateContentCalendar(userProfile, focusThemes, apiKey) {
  const content = `You are a LinkedIn content strategist for software developers targeting EU tech jobs.

DEVELOPER PROFILE:
${JSON.stringify(userProfile)}

FOCUS THEMES FOR THIS MONTH:
${focusThemes.join(', ')}

Generate a 30-day LinkedIn content calendar. Post on Tuesdays and Thursdays only (approximately 8-9 posts total — sustainable cadence).

For each post provide:
- day: number 1-30
- type: one of ["project_showcase", "lesson_learned", "hot_take", "behind_the_scenes", "tool_spotlight", "career_update", "technical_tip"]
- hook: the first line (make it stop the scroll — question, bold claim, or surprising stat)
- body: full post body (150-250 words, conversational, no corporate speak)
- hashtags: array of 4-5 relevant hashtags
- cta: call to action for the last line

Respond ONLY with valid JSON array, no markdown:
[{"day": 2, "type": "project_showcase", "hook": "...", "body": "...", "hashtags": ["#webdev"], "cta": "..."}]`;
  const text = await callClaude(apiKey, [{ role: 'user', content }], 5000);
  return parseJSON(text);
}

export async function regeneratePost(post, userProfile, apiKey) {
  const content = `Regenerate this LinkedIn post with a fresh angle. Same type and general topic, but different hook and approach.

POST TYPE: ${post.type}
CURRENT HOOK: ${post.hook}

USER PROFILE:
${JSON.stringify(userProfile)}

Provide:
- A new, more compelling hook
- Different body (150-250 words)
- Same type and hashtag themes

Respond ONLY with valid JSON:
{"hook": "...", "body": "...", "hashtags": ["#tag"], "cta": "..."}`;
  const text = await callClaude(apiKey, [{ role: 'user', content }], 1000);
  return parseJSON(text);
}

export async function draftComments(post, postAuthor, userProfile, apiKey) {
  const content = `Draft 3 LinkedIn comment options for this post. The commenter is a developer building visibility with EU tech recruiters.

COMMENTER PROFILE:
${JSON.stringify(userProfile)}

POST AUTHOR: ${postAuthor || 'unknown'}

POST CONTENT:
"${post}"

Generate 3 distinct comment styles:
1. "insight" — adds a specific technical insight or experience that extends the post's point
2. "question" — asks a genuinely curious follow-up question that shows depth
3. "agree_extend" — agrees with a specific point and adds a concrete personal example

Rules for all comments:
- 2-4 sentences max
- Sound like a real person, not a bot
- No "Great post!" openers — ever
- No flattery — engage with the substance
- Naturally positions the commenter as knowledgeable

Respond ONLY with valid JSON, no markdown:
{
  "insight": "...",
  "question": "...",
  "agree_extend": "..."
}`;
  const text = await callClaude(apiKey, [{ role: 'user', content }], 800);
  return parseJSON(text);
}

export async function analyzeGrowth(weeklyData, userProfile, apiKey) {
  const content = `Analyze this LinkedIn growth data for a developer targeting EU jobs and give actionable advice.

PROFILE: ${JSON.stringify(userProfile)}

WEEKLY DATA (last 8 weeks):
${JSON.stringify(weeklyData)}

Provide:
1. What's working (specific, data-backed)
2. What to change (specific, actionable)
3. This week's priority action (one thing only)

Keep it under 150 words total. Direct, no fluff.
Respond as plain text with three labeled sections.`;
  return await callClaude(apiKey, [{ role: 'user', content }], 500);
}

export async function readAnalyticsScreenshot(base64Image, apiKey) {
  const text = await callClaude(apiKey, [{
    role: 'user',
    content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/png', data: base64Image } },
      { type: 'text', text: 'Extract the LinkedIn analytics numbers from this screenshot. Respond ONLY with valid JSON: {"profileViews": 0, "postImpressions": 0, "newConnections": 0, "searchAppearances": 0}. If a value is not visible, use 0.' }
    ]
  }], 300, MODEL_HAIKU);
  return parseJSON(text);
}

export async function extractProfileFromCV(base64Data, mediaType, apiKey) {
  // mediaType: 'application/pdf' | 'image/png' | 'image/jpeg' | 'image/webp'
  const isPdf = mediaType === 'application/pdf';
  const contentBlock = isPdf
    ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64Data } }
    : { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64Data } };

  const prompt = `You are a CV parser. Extract all professional information from this resume/CV.

Return ONLY a valid JSON object with these exact fields (use empty string or empty array if not found):
{
  "name": "full name",
  "currentRole": "most recent job title",
  "yearsExperience": 0,
  "skills": ["skill1", "skill2"],
  "languages": ["English", "French"],
  "educationLevel": "Bachelor's | Master's | PhD | Bootcamp | Self-taught",
  "portfolioUrl": "",
  "githubUrl": "",
  "linkedinUrl": "",
  "email": "",
  "currentHeadline": "suggested LinkedIn headline based on their background",
  "aboutSection": "2-3 sentence professional summary based on their CV",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "duration": "2021 - 2023",
      "bullets": "raw description from CV"
    }
  ],
  "targetRoles": ["inferred target roles based on their experience trajectory"]
}

Rules:
- yearsExperience: calculate from work history dates, return integer
- skills: extract ALL technical skills mentioned anywhere in the CV
- targetRoles: infer 2-3 logical next-step roles based on their trajectory
- currentHeadline: write a punchy LinkedIn headline (max 180 chars) based on their strongest credentials
- aboutSection: write a compelling 2-3 sentence professional summary
- Do NOT wrap in markdown, return raw JSON only`;

  const text = await callClaude(apiKey, [{
    role: 'user',
    content: [contentBlock, { type: 'text', text: prompt }]
  }], 2000, MODEL_HAIKU);
  return parseJSON(text);
}

export async function suggestKeywordIntegration(keyword, section, userProfile, apiKey) {
  const content = `Suggest a natural way to integrate the keyword "${keyword}" into the ${section} section of this developer profile.

PROFILE: ${JSON.stringify(userProfile)}

Give a specific, concrete 1-2 sentence suggestion. Plain text only.`;
  return await callClaude(apiKey, [{ role: 'user', content }], 200, MODEL_HAIKU);
}

// ─── README Parser ────────────────────────────────────────────────────────────

export async function parseReadme(readmeContent, apiKey) {
  const content = `Extract key information from this project README to fill a LinkedIn post form.

README:
"""
${readmeContent.slice(0, 8000)}
"""

Return ONLY valid JSON (use "" if not found):
{
  "subject": "project name and one-line description",
  "whatBuilt": "2-3 sentences: what the project does, main features, tech stack used",
  "keyInsight": "the most interesting technical decision, challenge solved, or surprising finding from the README",
  "timeSpent": "",
  "outcome": "any mention of usage, stars, deployment, production use, or impact"
}`;
  const text = await callClaude(apiKey, [{ role: 'user', content }], 400, MODEL_HAIKU);
  return parseJSON(text);
}

// ─── Project Post Generator ────────────────────────────────────────────────────

export async function generateProjectPost(details, userProfile, apiKey) {
  const readmeSection = details.readme
    ? `\nPROJECT README (use for technical accuracy and specific details):\n"""\n${details.readme.slice(0, 6000)}\n"""\n`
    : '';

  const content = `You are writing a LinkedIn post for a software engineer. It must sound like a real developer casually sharing their experience — spontaneous, honest, a bit raw. NOT corporate. NOT "I'm thrilled to share". NOT "I'm passionate about".

DEVELOPER PROFILE:
${JSON.stringify(userProfile)}

PROJECT DETAILS:
- Subject/topic: ${details.subject}
- Time spent: ${details.timeSpent || 'a while'}
- What triggered it: ${details.context || 'curiosity'}
- What was built/learned: ${details.whatBuilt}
- Key insight or "aha" moment: ${details.keyInsight}
- Outcome/result: ${details.outcome || ''}
- Tone style: ${details.tone}
${readmeSection}
Rules:
- Open like a real person talking: "I spent the last X...", "Been heads down on X for Y...", "Three weeks ago I decided to..."
- Include a genuine pivot moment — "and then this hit me:", "here's the thing nobody tells you:", "what surprised me:"
- 2-3 concrete, specific takeaways (not generic life lessons)
- End with a question that invites real discussion
- 150-220 words total
- No buzzwords. No "game-changer". No emojis as bullet points.
- 3-4 hashtags at the end (relevant, not spammy)

Respond ONLY with valid JSON, no markdown:
{"hook": "the opening line that stops the scroll", "body": "the main post body", "cta": "closing question or invitation", "hashtags": ["#tag1", "#tag2"]}`;

  const text = await callClaude(apiKey, [{ role: 'user', content }], 800);
  return parseJSON(text);
}

// ─── LinkedIn Snapshot Screenshot Parser ──────────────────────────────────────

export async function parseLinkedInSnapshot(base64Image, apiKey) {
  const text = await callClaude(apiKey, [{
    role: 'user',
    content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/png', data: base64Image } },
      { type: 'text', text: 'Extract all visible LinkedIn profile data from this screenshot. Respond ONLY with valid JSON (use 0 or "" if not visible):\n{"connections": 0, "followers": 0, "profileViews": 0, "searchAppearances": 0, "headline": "", "location": "", "topSkills": [], "recommendationsCount": 0, "postImpressions": 0}' }
    ]
  }], 400, MODEL_HAIKU);
  return parseJSON(text);
}
