
export const getEmployees = () => {
    const employees = localStorage.getItem("employees");
    return employees ? JSON.parse(employees) : []; 
};

export const saveEmployees = (employees) => {
    localStorage.setItem(
        "employees", JSON.stringify(employees)
    )
}

export const getAssets = () => {
    const assets = localStorage.getItem("assets")
    return assets ? JSON.parse(assets) : []
}

export const saveAssets = (assets) => {
    localStorage.setItem(
        "assets", JSON.stringify(assets)
    )
}

export const getAssignments = () => {
    const assignments = localStorage.getItem("assignments");
    return assignments ? JSON.parse(assignments) : [];
}

export const saveAssignments = (assignments) => {
    localStorage.setItem("assignments", JSON.stringify(assignments)
    )
}

export const getMaintenance = () => {
    const maintenance = localStorage.getItem("maintenance");
    return maintenance ? JSON.parse(maintenance) : [];
};

export const saveMaintenance = (maintenance) => {
    localStorage.setItem("maintenance", JSON.stringify(maintenance));
};