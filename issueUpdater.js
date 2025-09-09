
async function updateIssueLabels(issue, token, projectId) {
  const URL = `https://gitlab.pcss.pl/api/v4/projects/${projectId}/issues/${issue.iid}`;

 
  const newLabels = [];


if (issue.parsedLabels.user) newLabels.push(`User:${issue.parsedLabels.user}`);
if (issue.parsedLabels.type) newLabels.push(`Type:${issue.parsedLabels.type}`);
if (issue.parsedLabels.status) newLabels.push(`Status:${issue.parsedLabels.status}`);

    const res = await fetch(URL, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
         labels: newLabels.join(","),
         due_date: issue.due_date,
         title: issue.title,
         milestone_id: issue.milestone_id ? Number(issue.milestone_id) : null,
         assignee_id: issue.assignee_id ? Number(issue.assignee_id) : null 
         })
    });
    
    const updatedIssue = await res.json();
    return updatedIssue;

  
}
