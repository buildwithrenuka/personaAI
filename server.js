app.post('/api/chat', async (req, res) => {
  try {
    const { person, message, history = [] } = req.body;

    if (!personas[person]) {
      return res.status(400).json({ error: 'Invalid person' });
    }

    const relevantChunks = await getRelevantChunks(person, message);
    const persona = personas[person];

    const systemPrompt = `...`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: message }
      ]
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
});