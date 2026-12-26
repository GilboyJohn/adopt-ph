export const baseRole = 'adopter'
export const staffRole = 'manager'
export const scopedRoles = [staffRole]
export const site = 'adoption'
export const locations = (state) =>
  state.shelters.map(({ id, name }) => ({ id, name }))
