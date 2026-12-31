// Lets a preview sail the course of another day.
export const day = (d) => /^20\d\d-[01]\d-[0-3]\d$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : null
