const monthYear =
            document.getElementById("monthYear");

        const daysContainer =
            document.getElementById("days");


        const prevMonth =
            document.getElementById("prevMonth");


        const nextMonth =
            document.getElementById("nextMonth");


        let currentDate = new Date();

        function renderCalendar() {

            
            let numberOfElements = 0;
            renderUpcomingTasks();

            const year =
                currentDate.getFullYear();

            const month =
                currentDate.getMonth();

            const firstDay =
                new Date(
                    year,
                    month,
                    1
                ).getDay();


            const lastDate =
                new Date(
                    year,
                    month + 1,
                    0
                ).getDate();



            const monthName =
                currentDate.toLocaleString(
                    "default",
                    {
                        month: "long"
                    }
                );

            monthYear.textContent =
                `${monthName} ${year}`;


            daysContainer.innerHTML = "";
            for (
                let i = 0;
                i < firstDay;
                i++
            ) {

                const emptyDay =
                    document.createElement("div");

                emptyDay.classList.add("empty");

                daysContainer.appendChild(
                    emptyDay
                );
                numberOfElements++;
            }


            for (
                let day = 1;
                day <= lastDate;
                day++
            ) {



                const dayElement =
                    document.createElement("div");


                dayElement.classList.add("day");


                const monthNumber =
                    String(month + 1)
                        .padStart(2, "0");




                const dayNumber =
                    String(day)
                        .padStart(2, "0");




                const dateString =
                    `${year}-${monthNumber}-${dayNumber}`;


                
                const timeslotsForThisDay =
                    Object.values(plannerData.timeslots).filter(
                        (timeslots) => 



                            timeslots.individual.start.slice(0,10) === dateString




                        
                    );




                dayElement.addEventListener(
                    "click",
                    function () {




                        openTaskModal(
                            dateString,
                            timeslotsForThisDay
                        );




                    }
                );



                dayElement.innerHTML = `




                    <span class="date-number">
                        ${day}
                    </span>




                    <div class="tasks-container">
                    </div>




                `;




                const taskContainer =
                    dayElement.querySelector(
                        ".tasks-container"
                    );

                const MAX_VISIBLE_TASKS = 3;
                timeslotsForThisDay
                    .slice(0, MAX_VISIBLE_TASKS)
                    .forEach(
                        function (timeslots, index) {

                            const taskElement =
                                document.createElement("div");

                            taskElement.classList.add(
                                "task"
                            );

                            taskElement.textContent =
                                `• ${timeslots.task.name}`;
                            if (
                                index === MAX_VISIBLE_TASKS - 1 &&
                                timeslotsForThisDay.length > MAX_VISIBLE_TASKS
                            ) {

                                taskElement.textContent += "...";
                            }

                            taskContainer.appendChild(
                                taskElement
                            );

                        }
                    );

                const today = new Date();

                if (
                    day === today.getDate() &&
                    month === today.getMonth() &&
                    year === today.getFullYear()
                ) {

                    dayElement.classList.add(
                        "today"
                    );

                }

                daysContainer.appendChild(
                    dayElement
                );


            numberOfElements++;
            }
            /* let daysElements = document.getElementById("days").children;
            for (let i = 0; i < daysElements.length; i++) {
                daysElements[i].style.
            } */
            if ((numberOfElements / 7) > 5) {
                for (
                let i = numberOfElements;
                i < 42;
                i++
                    ) {

                        const emptyDay =
                            document.createElement("div");

                        emptyDay.classList.add("empty");

                        daysContainer.appendChild(
                            emptyDay
                        );
                    }
                daysContainer.style.gridTemplateRows = "repeat(6, 1fr)";
            } else if ((numberOfElements / 7) > 4) {
                for (
                let i = numberOfElements;
                i < 35;
                i++
                    ) {

                        const emptyDay =
                            document.createElement("div");

                        emptyDay.classList.add("empty");

                        daysContainer.appendChild(
                            emptyDay
                        );
                    }
                daysContainer.style.gridTemplateRows = "repeat(5, 1fr)";
            } else if ((numberOfElements / 7) == 4) {
                daysContainer.style.gridTemplateRows = "repeat(4, 1fr)";
            }

        }

        /* FOR THE UPCOMING TASKS */
        function renderUpcomingTasks() {
        const box = document.getElementById("currentTasks");
        if (!box) return;

        const slots =
            (typeof plannerData !== "undefined" && plannerData.timeslots)
                ? Object.values(plannerData.timeslots)
                : [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const unique = new Map();
        slots.forEach(function (slot) {
            const deadlineText = String(slot.task.deadline).slice(0, 10);
            const key = slot.task.name + "|" + deadlineText;
            if (!unique.has(key)) {
                unique.set(key, { name: slot.task.name, deadlineText: deadlineText });
            }
        });

        const upcoming = [];
        unique.forEach(function (item) {
            const date = new Date(item.deadlineText + "T00:00:00");
            if (isNaN(date)) return;
            const daysLeft = Math.round((date - today) / (1000 * 60 * 60 * 24));
            if (daysLeft < 0) return;  
            upcoming.push({ name: item.name, date: date, daysLeft: daysLeft });
        });

        /* Nearest deadline first */
        upcoming.sort(function (a, b) {
            return a.date - b.date || String(a.name).localeCompare(String(b.name));
        });

        box.innerHTML = "";

        if (upcoming.length === 0) {
            const empty = document.createElement("p");
            empty.className = "upcoming-empty";
            empty.textContent = "No upcoming tasks yet. Click \"Add Task\" to get started.";
            box.appendChild(empty);
            return;
        }

        const title = document.createElement("div");
        title.className = "upcoming-title";
        title.textContent = "UPCOMING DEADLINES";
        box.appendChild(title);

        const list = document.createElement("ul");
        list.className = "upcoming-list";

        upcoming.forEach(function (task) {
            const li = document.createElement("li");
            li.className = "upcoming-item";

            const nameEl = document.createElement("span");
            nameEl.className = "upcoming-name";
            nameEl.textContent = task.name;

            let dueText;
            if (task.daysLeft === 0) dueText = "Due today";
            else if (task.daysLeft === 1) dueText = "Due tomorrow";
            else dueText = task.daysLeft + " days left";

            const dueEl = document.createElement("span");
            dueEl.className = "upcoming-due" + (task.daysLeft <= 3 ? " urgent" : "");
            dueEl.textContent = dueText;

            const dateEl = document.createElement("small");
            dateEl.textContent = task.date.toLocaleDateString("default", {
                month: "short", day: "numeric", year: "numeric"
            });
            dueEl.appendChild(dateEl);

            li.appendChild(nameEl);
            li.appendChild(dueEl);
            list.appendChild(li);
        });

        box.appendChild(list);
    }


        prevMonth.addEventListener(
            "click",
            function () {
                currentDate.setMonth(
                    currentDate.getMonth() - 1
                );

                renderCalendar();

            }
        );


        nextMonth.addEventListener(
            "click",
            function () {
                currentDate.setMonth(
                    currentDate.getMonth() + 1
                );

                renderCalendar();

            }
        );


        /* cal task */

        const taskModal =
            document.getElementById("taskModal");
        const modalDate =
            document.getElementById("modalDate");

        const modalTaskList =
            document.getElementById("modalTaskList");
        const closeModal =
            document.getElementById("closeModal");
        function openTaskModal(
            dateString,
            timeslots
        ) {

            const date =
                new Date(
                    dateString + "T00:00:00"
                );

            const formattedDate =
                date.toLocaleDateString(
                    "default",
                    {
                        month: "long",
                        day: "numeric",
                        year: "numeric"
                    }
                );

            modalDate.textContent =
                `Tasks for ${formattedDate}`;

            modalTaskList.innerHTML = "";

            if (timeslots.length === 0) {

                modalTaskList.innerHTML =
                    "<p>No tasks scheduled.</p>";

            }

            timeslots.forEach(
                function (timeslot) {

                    const taskElement =
                        document.createElement("div");

                    taskElement.classList.add(
                        "modal-task"
                    );

                    taskElement.innerHTML = `

                        <div class="modal-task-name">
                            • ${timeslot.task.name}
                        </div>

                     <div class="modal-task-time">
                       Do this from: ${timeslot.individual.start.slice(0,10)} at ${timeslot.individual.start.slice(11,19)}
                     </div>
                     <div class="modal-task-time">
                       to: ${timeslot.individual.end.slice(0,10)} at ${timeslot.individual.end.slice(11,19)}
                     </div>

                    <div class="modal-task-deadline">
                      Deadline: ${timeslot.task.deadline}
                     </div>
                    `;

                    modalTaskList.appendChild(
                        taskElement
                    );

                }
            );


            taskModal.style.display = "flex";

        }

        closeModal.addEventListener(
            "click",
            function () {

                taskModal.style.display = "none";

            }
        );

        taskModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target === taskModal
                ) {
                    taskModal.style.display = "none";

                }
            }
        );

        /* first time*/

        const firstTimeScreen =
            document.getElementById("firstTimeScreen");

        const questionnaireScreen =
            document.getElementById("questionnaireScreen");

        const homeScreen =
            document.getElementById("homeScreen");

        const topbar = 
            document.getElementById("topbar");

        const proceedButton =
            document.getElementById("proceedButton");

        const questionnaireBackButton =
            document.querySelector("#questionnaireForm .back-button");

        const firstLoadButton =
            document.getElementById("firstLoadButton");
        const questionnaireForm =
            document.getElementById("questionnaireForm");

        const nameInput =
            document.getElementById("nameInput");

        const sleepBeginInput = 
            document.getElementById("sleepBeginTime");
        const sleepEndInput = 
            document.getElementById("sleepEndTime");
        const workBeginInput = 
            document.getElementById("workBeginTime");
        const workEndInput = 
            document.getElementById("workEndTime");

        const shiftInput =
            document.getElementById("shiftInput");

        const workInput =
            document.getElementById("workInput");

        const workdaysSleepTime =
            document.getElementById("workdaysSleepTime");

        const workdaysAwake =
            document.getElementById("workdaysAwake");
        
        const workfreeSleepTime =
            document.getElementById("workfreeSleepTime");

        const workfreeAwakeTime =
            document.getElementById("workfreeAwakeTime");

        const homeHeading =
            document.getElementById("homeHeading");
        const addtaskButton =
            document.getElementById("addtaskButton");


        
        /* QS */

        proceedButton.addEventListener(
            "click",
            function () {
                firstTimeScreen.style.display =
                    "none";

                topbar.style.display = "none";

                questionnaireScreen.style.display =
                    "flex";

            }
        );

        /* QUESTIONNAIRE BACK */

        questionnaireBackButton.addEventListener(
        "click",
         function () {

        questionnaireScreen.style.display =
            "none";


        firstTimeScreen.style.display =
            "flex";

            }
        );

        /* ADD TASK */

        addtaskButton.addEventListener(
            "click",
             function () {
                taskForm.reset();
                homeScreen.style.display =
                    "none";

                topbar.style.display = "none";

                taskScreen.style.display =
                    "flex";

             }
        );
        /* Submit */

        questionnaireForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                const name =
                    nameInput.value.trim();

                const sleepBegin = 
                    sleepBeginInput.value.trim();
                const sleepEnd = 
                    sleepEndInput.value.trim();
                const workBegin = 
                    workBeginInput.value.trim();
                const workEnd = 
                    workEndInput.value.trim();
               
                //Changed this
                const shift =
                    shiftInput.value;
               
                // tama ba if trim    
                const work =
                    workInput.value.trim();  
                   
                const workdaysleep =
                    workdaysSleepTime.value.trim();

                const workdaysawake =
                    workdaysAwake.value.trim();

                const workfreesleep =
                    workfreeSleepTime.value.trim();

                const workfreeawake =
                    workfreeAwakeTime.value.trim();
                   
                if (
                    name === "" ||
                    shift === "" ||
                    sleepBegin === "" ||
                    sleepEnd === "" ||
                    workBegin === "" ||
                    workEnd === "" ||
                    work === "" ||
                    workdaysleep === "" ||
                    workdaysawake === "" ||
                    workfreesleep === "" ||
                    workfreeawake === ""
                ) {

                    alert(
                        "Please complete the questionnaire."
                    );

                    return;
                }

                /* chronotype calculation */

                let chronotype;
                let wfs = parseInt(workfreesleep.slice(0,2)) * 60 + parseInt(workfreesleep.slice(3,5));
                let wfa = parseInt(workfreeawake.slice(0,2)) * 60 + parseInt(workfreeawake.slice(3,5));
                if (wfs > wfa) {
                    wfa += 1440;
                }
                let SDF = wfa - wfs;
                let MSF = wfs + (SDF/2);

                let wds = parseInt(workdaysleep.slice(0,2)) * 60 + parseInt(workdaysleep.slice(3,5));
                let wda = parseInt(workdaysawake.slice(0,2)) * 60 + parseInt(workdaysawake.slice(3,5));
                if (wds > wda) {
                    wda += 1440;
                }
                let sdd = wda - wds;
                let MSD = wds + (sdd/2);

                let workdays = parseInt(work);
                let SDW = (sdd*workdays/7) + (SDF*(7-workdays)/7);
                
                let MSFsc;
                let MSFbig = MSF - 60;
                if (SDF <= SDW) {
                    MSFsc = MSF;
                } else {
                    MSFsc = MSF - (SDF - SDW)/2;
                }
                if (MSFsc < MSFbig) { // if overall weekly sleep duration is less than sleep duration on free days
                    chronotype = 1;
                } else {
                    chronotype = 0;
                }

                /* for sleep slots and work slots */

                initializePlannerData(
                    name,
                    chronotype,
                    sleepBegin,
                    sleepEnd,
                    workBegin,
                    workEnd
                );

                homeHeading.textContent =
                    `Welcome, ${name}!`;

                questionnaireScreen.style.display =
                    "none";
                topbar.style.display = "flex";

                homeScreen.style.display =
                    "flex";

                renderCalendar();
            }
        );



        /* First load */

        firstLoadButton.addEventListener(
            "click",
            function () {

                document
                    .getElementById("loadFunction")
                    .click();
            }
        );

        /* TASK PAGE*/

const taskScreen =
    document.getElementById("taskScreen");

const taskForm =
    document.getElementById("taskForm");

const numTasks =
    document.getElementById("numTasks");

const taskFields =
    document.getElementById("taskFields");

const moodGroup =
    document.querySelector(".mood-group");

const moodInput =
    document.getElementById("moodInput");

const generateTasksButton =
    document.getElementById("generateTasksButton");

const submitTasksButton =
    document.getElementById("submitTasksButton");

const backToQuestionnaireButton =
    document.getElementById("backToQuestionnaireButton");


/* GENERATE TASK INPUTS */

generateTasksButton.addEventListener(
    "click",
    function () {

        const numberOfTasks =
            parseInt(numTasks.value);

        if (
            isNaN(numberOfTasks) ||
            numberOfTasks <= 0
        ) {
            alert(
                "Please enter a valid number of tasks."
            );

            return;
        }


        taskFields.innerHTML = "";


        for (
            let i = 1;
            i <= numberOfTasks;
            i++
        ) {

            const taskBlock =
                document.createElement("div");

            taskBlock.className =
                "task-block";


           taskBlock.innerHTML = `

             <h2>TASK ${i}</h2>

              <div class="task-name-group">

                <label for="taskName${i}">
                   Task Name  (optional)
               </label>

           <input
              type="text"
               id="taskName${i}"
               name="taskName${i}"
               placeholder="Enter task name">

    </div>


    <div class="task-details-row">

        <div class="task-detail-group">

            <label for="taskPriority${i}">
                Priority <span class="questionnaire-required">*</span>
            </label>

            <input
                        type="number"
                        id="taskPriority${i}"
                        name="taskPriority${i}"
                        min="1"
                        max="10"
                        placeholder="(1-10)"
                        required>

        </div>


        <div class="task-detail-group">

            <label for="taskTedium${i}">
                Tedium <span class="questionnaire-required">*</span>
            </label>

            <input
                        type="number"
                        id="taskTedium${i}"
                        name="taskTedium${i}"
                        min="1"
                        max="10"
                        placeholder="(1-10)"
                        required>

        </div>


        <div class="task-detail-group">

            <label for="taskDeadline${i}">
                Deadline <span class="questionnaire-required">*</span>
            </label>

            <input
                type="date"
                id="taskDeadline${i}"
                name="taskDeadline${i}"
                required>

        </div>

    </div>

`;
            taskFields.appendChild(taskBlock);
        }


        /* Show submit button */

        generateTasksButton.style.display =
            "none";

        submitTasksButton.style.display =
            "block";

        /* Show mood input */

        moodGroup.style.display =
            "block";

        moodInput.required =
            true;
    }
);

/*  TASK BACK BUTTON */

backToQuestionnaireButton.addEventListener(
    "click",
    function () {
        taskForm.reset();
        taskFields.innerHTML = "";
        generateTasksButton.style.display = "block";
        submitTasksButton.style.display = "none";
        moodGroup.style.display = "none";
        moodInput.required = false;
    }
)


/* SUBMIT TASKS */

taskForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const numberOfTasks =
            parseInt(numTasks.value);

                const usedNames = new Set();

        if (typeof plannerData !== "undefined" && plannerData.timeslots) {
            Object.values(plannerData.timeslots).forEach(function (slot) {
                usedNames.add(String(slot.task.name).toLowerCase());
            });
        }

        for (let i = 1; i <= numberOfTasks; i++) {
            const typed = document.getElementById(`taskName${i}`).value.trim();
            if (typed !== "") {
                usedNames.add(typed.toLowerCase());
            }
        }

        let nextDefaultNumber = 1;
        function nextDefaultName() {
            while (usedNames.has(`task ${nextDefaultNumber}`)) {
                nextDefaultNumber++;
            }
            const newName = `Task ${nextDefaultNumber}`;
            usedNames.add(newName.toLowerCase());
            return newName;
        }

        const tasks = [];


        for (
            let i = 1;
            i <= numberOfTasks;
            i++
        ) {

            let name =
                document
                    .getElementById(`taskName${i}`)
                    .value
                    .trim();

            if (name === "") {
                name = nextDefaultName();
            }


            const priority =
                parseInt(
                    document
                        .getElementById(`taskPriority${i}`)
                        .value
                );


            const tedium =
                parseInt(
                    document
                        .getElementById(`taskTedium${i}`)
                        .value
                );


            const deadlineDate = 
                document.getElementById(`taskDeadline${i}`).value;

                if (deadlineDate === "") {
                    alert("Please enter a deadline for Task " + i + ".");
                    return;
                }
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const selectedDate = new Date(deadlineDate + "T00:00:00");
                selectedDate.setHours(0, 0, 0, 0);

                const deadlineDays = Math.round(
                (selectedDate - today) / (1000 * 60 * 60 * 24)
            );

            if (deadlineDays < 1 || deadlineDays > 365) {
                alert("Deadline must be between 1 and " + days + " days from today.");
                return;
            }


            if (
                /*name === "" ||*/
                priority < 1 ||
                priority > 10 ||
                tedium < 1 ||
                tedium > 10 ||
                deadlineDate === ""

            ) {

                alert(
                    `Please check the information for Task ${i}.`
                );

                return;
            }


            tasks.push({
                name: name,
                priority: priority,
                tedium: tedium,
                deadline: deadlineDate,
                deadlineDays: deadlineDays
            });
        }


        /* Sort tasks by deadline
           Same as Python prototype */

        tasks.sort(
            function (a, b) {
                return a.deadline - b.deadline;
            }
        );


        console.log(
            "Tasks submitted:",
            tasks
        );



        /* Run GA */
        let timeslotsPromise = Run(tasks);
        console.log(timeslotsPromise);
        let timeslotsArray;
        timeslotsPromise.then((value) => {
            timeslotsArray = value;
            plannerData.timeslots = plannerData.timeslots.concat(timeslotsArray);
            taskScreen.style.display = "none";
            topbar.style.display = "flex";
            homeScreen.style.display = "flex";
            renderCalendar();
            taskForm.reset();
            taskFields.innerHTML = "";
            generateTasksButton.style.display = "block";
            submitTasksButton.style.display = "none";
            moodGroup.style.display = "none";
            moodInput.required = false;
        })
        .catch((error) => {
            console.error("Schedule generation failed:", error);
            alert("Could not generate your schedule. Please ensure sentiment model has loaded before retrying.");
        });
    }
);


/* BACK TO home */

backToQuestionnaireButton.addEventListener(
    "click",
    function () {

        taskScreen.style.display =
            "none";

        homeScreen.style.display =
            "flex";

        topbar.style.display = "flex";

    }
);

    /* pull up the calendar in mobile mode */
    const pullup = document.getElementById("pullCalendar");
    const rightContent = document.getElementById("right-content");
    let isPulledUp = false;
    pullup.addEventListener(
        "click",
        function () {
            if (!isPulledUp) {
                isPulledUp = true;
                pullup.innerHTML = "&#9660;";
                rightContent.style.transform = "translateY(0%)";
            } else {
                isPulledUp = false;
                pullup.innerHTML = "&#9650;";
                rightContent.style.transform = "translateY(84%)";
            }
        }
    )