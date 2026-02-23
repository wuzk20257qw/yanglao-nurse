/**
 * 表单验证工具
 */

/**
 * 验证手机号
 */
export function validatePhone(phone) {
  const reg = /^1[3-9]\d{9}$/
  return reg.test(phone)
}

/**
 * 验证密码（6-20位，包含字母和数字）
 */
export function validatePassword(password) {
  const reg = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/
  return reg.test(password)
}

/**
 * 验证验证码（6位数字）
 */
export function validateCode(code) {
  const reg = /^\d{6}$/
  return reg.test(code)
}

/**
 * 验证身份证号
 */
export function validateIdCard(idCard) {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return reg.test(idCard)
}

/**
 * 验证邮箱
 */
export function validateEmail(email) {
  const reg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return reg.test(email)
}

/**
 * 验证必填
 */
export function validateRequired(value, fieldName = '此项') {
  if (value === null || value === undefined || value === '') {
    return `${fieldName}不能为空`
  }
  return null
}

/**
 * 验证数字范围
 */
export function validateRange(value, min, max, fieldName = '值') {
  if (value === null || value === undefined || value === '') {
    return null
  }
  const num = Number(value)
  if (isNaN(num)) {
    return `${fieldName}必须是数字`
  }
  if (num < min || num > max) {
    return `${fieldName}必须在${min}-${max}之间`
  }
  return null
}

/**
 * 验证血压格式
 */
export function validateBloodPressure(bp) {
  if (!bp) return '血压不能为空'
  const parts = bp.split('/')
  if (parts.length !== 2) {
    return '血压格式不正确，应为 收缩压/舒张压'
  }
  const systolic = Number(parts[0])
  const diastolic = Number(parts[1])
  if (isNaN(systolic) || isNaN(diastolic)) {
    return '血压必须是数字'
  }
  if (systolic < 60 || systolic > 250) {
    return '收缩压应在60-250之间'
  }
  if (diastolic < 40 || diastolic > 150) {
    return '舒张压应在40-150之间'
  }
  return null
}

/**
 * 表单验证器
 */
export function createValidator(rules) {
  return function(values) {
    const errors = {}
    let isValid = true

    for (const key in rules) {
      const rule = rules[key]
      const value = values[key]
      const label = rule.label || key

      if (rule.required) {
        const error = validateRequired(value, label)
        if (error) {
          errors[key] = error
          isValid = false
          continue
        }
      }

      if (value && rule.phone) {
        if (!validatePhone(value)) {
          errors[key] = `${label}格式不正确`
          isValid = false
        }
      }

      if (value && rule.password) {
        if (!validatePassword(value)) {
          errors[key] = `${label}必须是6-20位，包含字母和数字`
          isValid = false
        }
      }

      if (value && rule.code) {
        if (!validateCode(value)) {
          errors[key] = `${label}必须是6位数字`
          isValid = false
        }
      }

      if (value && rule.idCard) {
        if (!validateIdCard(value)) {
          errors[key] = `${label}格式不正确`
          isValid = false
        }
      }

      if (value && rule.email) {
        if (!validateEmail(value)) {
          errors[key] = `${label}格式不正确`
          isValid = false
        }
      }

      if (value && rule.min !== undefined && rule.max !== undefined) {
        const error = validateRange(value, rule.min, rule.max, label)
        if (error) {
          errors[key] = error
          isValid = false
        }
      }

      if (value && rule.custom && typeof rule.custom === 'function') {
        const error = rule.custom(value, values)
        if (error) {
          errors[key] = error
          isValid = false
        }
      }
    }

    return { isValid, errors }
  }
}
