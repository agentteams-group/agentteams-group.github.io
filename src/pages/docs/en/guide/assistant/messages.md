---
layout: ../../../../../layouts/DocsLayout.astro
description: "A message to an assistant can combine text, images and files. Voice input produces an editable draft that can be reviewed before sending."
---

A message to an assistant can combine text, images and files. Voice input produces an editable draft that can be reviewed before sending.

## Attachments, previews and drafts

An **attachment** travels with the message. The **preview** lets you check your selection. Voice input creates an editable text draft. To share the recording itself, attach the audio file in a client that supports the format.

## Images and attachments

Select a file or paste a screenshot. Wait for the preview and specify the scope, such as “Compare the button positions in the second image.” Verify the filename and preview after sending. Image interpretation requires a compatible model.

## Voice input

Allow microphone access. After recording, check names, numbers and paths in the draft before sending. If recording fails, check site permissions, the browser’s secure context and the transcription service.

## Compare two screenshots

Suppose you want to know whether the squad launcher is easy to find on a phone. Redact account and chat details. Attach the old and new screenshots in order, then state your question in the same message.

> Image 1 is the old layout and image 2 is the new one. Compare only actions near the composer. Describe the button position, labels and potential confusion in each. Flag anything illegible.

If the reply covers one image, check that both appear in history and ask for a separate description of each. If thumbnails exist but the model can’t read them, check image support and try one cropped image.

When dictating, check image numbers, dates and negatives before sending. Save originals to [team files](/docs/en/guide/assets/files/) with revision labels for later review.

## Frequently asked questions

### Why can I see the image while the assistant cannot read it?

The client renders the preview. Check whether the agent’s [model](/docs/en/guide/assets/models/) accepts images. Paste the important text into the message if needed.

### How can I keep an attachment for the team?

Open the attachment menu and save it to team files. If your client lacks that action, download the file and upload it to the [team folder](/docs/en/guide/assets/files/).
