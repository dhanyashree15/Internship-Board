const internshipList = document.getElementById("internshipList");
const searchInput = document.getElementById("searchInput");
const domainFilter = document.getElementById("domainFilter");

const applicationForm = document.getElementById("applicationForm");
const internshipSelect = document.getElementById("internshipId");
const formMessage = document.getElementById("formMessage");

let internships = [];
let lastApplication = null;

// LOAD INTERNSHIPS
async function loadInternships() {
    internshipList.textContent = "Loading internships...";

    try {
        const response = await fetch("/api/internships?page=1&limit=100");

        if (!response.ok) {
            throw new Error("Failed to load internships");
        }

        const result = await response.json();

        internships = result.data || [];

        loadInternshipOptions();
        displayInternships();

    } catch (error) {
        internshipList.replaceChildren();

        const message = document.createElement("p");
        message.textContent =
            "Unable to load internships. Please try again.";

        const retryButton = document.createElement("button");
        retryButton.textContent = "Retry";
        retryButton.addEventListener("click", loadInternships);

        internshipList.append(message, retryButton);
    }
}

// DISPLAY INTERNSHIPS
function displayInternships() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedDomain = domainFilter.value;

    const filteredInternships = internships.filter(internship => {

        const matchesSearch =
            internship.title.toLowerCase().includes(searchText) ||
            internship.company.toLowerCase().includes(searchText);

        const matchesDomain =
            selectedDomain === "all" ||
            internship.type === selectedDomain;

        return matchesSearch && matchesDomain;
    });

    internshipList.replaceChildren();

    if (filteredInternships.length === 0) {
        internshipList.textContent = "No internships found!";
        return;
    }

    filteredInternships.forEach(internship => {

        const card = document.createElement("div");
        card.className = "card";

        const title = document.createElement("h2");
        title.textContent = internship.title;

        const company = document.createElement("p");
        company.textContent = "Company: " + internship.company;

        const location = document.createElement("p");
        location.textContent = "Location: " + internship.location;

        const type = document.createElement("p");
        type.textContent = "Type: " + internship.type;

        card.append(title, company, location, type);
        internshipList.appendChild(card);
    });
}

// LOAD INTERNSHIP DROPDOWN
function loadInternshipOptions() {
    internshipSelect.innerHTML =
        '<option value="">Choose Internship</option>';

    internships.forEach(internship => {
        const option = document.createElement("option");

        option.value = internship.id;
        option.textContent = internship.title;

        internshipSelect.appendChild(option);
    });
}

// SEARCH AND FILTER
searchInput.addEventListener("input", displayInternships);
domainFilter.addEventListener("change", displayInternships);

// APPLICATION SUBMISSION
async function submitApplication(data) {

    formMessage.textContent = "Submitting application...";

    try {
        const response = await fetch("/api/applications", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Submission failed");
        }

        formMessage.textContent =
            "Application submitted successfully!";

        applicationForm.reset();
        lastApplication = null;

    } catch (error) {

        formMessage.textContent =
            error.message || "Submission failed. Please try again.";

        if (!lastApplication) {
            return;
        }

        const retryButton = document.createElement("button");
        retryButton.textContent = "Retry Submission";

        retryButton.addEventListener("click", () => {
            submitApplication(lastApplication);
        }, { once: true });

        formMessage.appendChild(document.createElement("br"));
        formMessage.appendChild(retryButton);
    }
}

// CLIENT-SIDE VALIDATION
applicationForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = document.getElementById("applicantName").value.trim();
    const email = document.getElementById("applicantEmail").value.trim();
    const internshipId = internshipSelect.value;
    const message = document.getElementById("coverMessage").value.trim();

    if (name.length < 3 || message.length < 10) {
        formMessage.textContent = "Please enter valid details.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formMessage.textContent = "Please enter a valid email.";
        return;
    }

    if (!internshipId) {
        formMessage.textContent = "Please select an internship.";
        return;
    }

    // Match backend field names
    lastApplication = {
        applicant_name: name,
        email: email,
        internship_id: Number(internshipId),
        message: message
    };

    await submitApplication(lastApplication);
});

// INITIAL LOAD
loadInternships();