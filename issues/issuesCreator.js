
async function createNewIssue(newIssue, token, projectId) {
  const URL = `https://gitlab.pcss.pl/api/v4/projects/${projectId}/issues`;


  const labels = [];
  if (newIssue.user) labels.push(`User:${newIssue.user}`);
  if (newIssue.type) labels.push(`Type:${newIssue.type}`);
  if (newIssue.status) labels.push(`Status:${newIssue.status}`);


    const res = await fetch(URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: newIssue.title,
        due_date: newIssue.due_date || null,
        labels: labels.join(","),
        description: newIssue.description || "",
        milestone_id: newIssue.milestone_id ? Number(newIssue.milestone_id) : null,
        assignee_id: newIssue.assignee_id ? Number(newIssue.assignee_id) : null
      })
    });

    if (!res.ok) throw new Error("Błąd tworzenia issue");

    const createdIssue = await res.json();
    console.log("Nowe issue utworzone:", createdIssue);

    // parsujemy labele jak w updateIssue
    const parsedLabels = { user: [], type: [], status: [] };
    createdIssue.labels.forEach(label => {
      if (label.includes(":")) {
        const [key, value] = label.split(":");
        const lowerKey = key.toLowerCase();
        if (!parsedLabels[lowerKey]) parsedLabels[lowerKey] = [];
        parsedLabels[lowerKey].push(value.trim());
      }
    });
    createdIssue.parsedLabels = parsedLabels;

    return createdIssue;

  
}
