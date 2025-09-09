const app = Vue.createApp({
  data() {
    return {
      issues: [],
      filterText: "",
      allUsers: [],
      allTypes: [],
      allStatus: [],
      allMilestones: [],
      allUsersAssignable: [],
      tokenInput: "",
      token: "",
      showModal: false,     // steruje widocznością modala
      groups: [],           // wszystkie grupy
      selectedGroup: "",    // wybrana grupa (id)
      projects: []  ,        // projekty w wybranej grupie localstorage sesionstorake
      selectedProject: null, 
      newIssue: {
        title: "",
        description: "",
        type: [],
        user: [],
        status: [],
        due_date: "",
        milestone_id: null ,
        assignee_id: null  
      }
    }
  },
  created() {
  this.token = getToken();
  this.tokenInput = this.token;
  },
  computed: {
    filteredIssues() {
      if (!this.filterText) {
        return this.issues;
      }
      const text = this.filterText.toLowerCase();
      return this.issues.filter(issue => {
        const checkValue = val => val && val.toLowerCase().includes(text);

        return (
          (issue.author.name && checkValue(issue.author.name)) ||
          checkValue(issue.parsedLabels.type) ||
          checkValue(issue.parsedLabels.user) ||
          checkValue(issue.parsedLabels.status) ||
          (issue.title && checkValue(issue.title)) ||
          (issue.due_date && checkValue(issue.due_date))
        );
      });
    }
  },
  methods: {
    saveToken() {
      if (!this.tokenInput) {
        alert("Podaj token!");
        return;
      }
      this.token = this.tokenInput;
      saveToken(this.tokenInput);
      alert("Token zapisany 👍");
    },
    clearToken() {
      this.token = "";
      this.tokenInput = "";
      clearToken();
      alert("Token usunięty");
    },
    async getIssues(origin, id) {
      this.selectedProject = origin === "projects" ? id : null;
      // 1. pobieramy wszystkie dostępne labele
      const URL_LABEL = `https://gitlab.pcss.pl/api/v4/projects/2604/labels/?per_page=80`;
      const resLabel = await fetch(URL_LABEL, { headers: { "Authorization": `Bearer ${this.token}` } });
      const labels = await resLabel.json();

      this.allUsers  = [...new Set(labels
                     .filter(l => l.name.toLowerCase().startsWith("user:"))
                     .map(l => l.name.split(":")[1].trim()))];

      this.allTypes  = [...new Set(labels
                     .filter(l => l.name.toLowerCase().startsWith("type:"))
                     .map(l => l.name.split(":")[1].trim()))];
      this.allStatus = [...new Set(labels
                     .filter(l => l.name.toLowerCase().startsWith("status:"))
                     .map(l => l.name.split(":")[1].trim()))];


      const URL = `https://gitlab.pcss.pl/api/v4/${origin}/${id}/issues`;
      const res = await fetch(URL, { headers: { "Authorization": `Bearer ${this.token}` } });
      const data = await res.json();


      this.issues = data.map(issue => {
      const parsedLabels = { user: "", type: "", status: "" };

      issue.labels.forEach(label => {
        if (label.includes(":")) {
          const [key, value] = label.split(":");
          const lowerKey = key.toLowerCase();
          if (parsedLabels[lowerKey] === undefined) parsedLabels[lowerKey] = "";
          parsedLabels[lowerKey] = value.trim();
        }
      });

        return { ...issue, parsedLabels,  milestone_id:
           issue.milestone ? issue.milestone.id : null ,
           assignee_id: issue.assignee ? issue.assignee.id : null

        };
      });
    },
    async getGroups() {
      const res = await fetch("https://gitlab.pcss.pl/api/v4/groups?per_page=100");
      this.groups = await res.json();
      console.log("Pobrane grupy:", this.groups);
    },
    async getProjects() {
      if (!this.selectedGroup) return;
      const res = await fetch(`https://gitlab.pcss.pl/api/v4/groups/${this.selectedGroup}/projects`, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      this.projects = await res.json();
      console.log("Projekty w grupie:", this.projects);
    },
    
    async updateIssue(issue) {
      const TOKEN = this.token;
      await updateIssueLabels(issue, TOKEN, issue.project_id);
    },
    async createIssue() {
      if (!this.selectedProject) {
        alert("Najpierw wybierz projekt, aby dodać nowe issue!");
        return;
      }

      if (!this.newIssue.title) {
        alert("Tytuł  jest wymagany!");
        return;
      }      
        const createdIssue = await createNewIssue(this.newIssue, this.token, this.selectedProject);
        createdIssue.milestone_id = createdIssue.milestone ? createdIssue.milestone.id : null;
        this.issues.push(createdIssue);
        
        this.newIssue = { title: "", type: "", user: "", status: "", due_date: "", milestone_id: null };
        this.getIssues('projects', createdIssue.project_id )     
    },
    async getMilestones(origin, id) {
  

  
    const URL = `https://gitlab.pcss.pl/api/v4/${origin}/${id}/milestones?include_ancestors=true&state=active&per_page=100`;

    try {
      const res = await fetch(URL, {
        headers: { "Authorization": `Bearer ${this.token}` }
      });

      if (!res.ok) throw new Error("Błąd pobierania milestone'ów");

      this.allMilestones = await res.json();
      console.log("Milestone'y projektu:", this.allMilestones);

    } catch (err) {
        console.error("Błąd getMilestones:", err);
      }
    },
    async getAssignableUsers(projectId) {
      const res = await fetch(`https://gitlab.pcss.pl/api/v4/projects/${projectId}/members/all`, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      this.allUsersAssignable = await res.json();
    },
    async onProjectSelected(origin, id) {
      // this.selectedProject = projectId;
      await this.getIssues(origin, id);
      await this.getMilestones(origin, id);
      if(origin = 'projects'){
        await this.getAssignableUsers(id); 

      }
}
}
  
});
